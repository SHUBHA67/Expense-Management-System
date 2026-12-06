package com.expense.service;

import com.expense.dto.*;
import com.expense.entity.TransactionType;
import com.expense.exception.BadRequestException;
import com.expense.repository.TransactionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class ReportService {

    private final TransactionRepository transactions;

    public ReportService(TransactionRepository transactions) {
        this.transactions = transactions;
    }

    public DashboardResponse dashboard(Long userId, YearMonth month) {
        BigDecimal totalIncome = transactions.total(userId, TransactionType.INCOME, null, null);
        BigDecimal totalExpenses = transactions.total(userId, TransactionType.EXPENSE, null, null);
        LocalDate start = month.atDay(1);
        LocalDate end = month.atEndOfMonth();
        BigDecimal income = transactions.total(userId, TransactionType.INCOME, start, end);
        BigDecimal expenses = transactions.total(userId, TransactionType.EXPENSE, start, end);

        return new DashboardResponse(month, totalIncome, totalExpenses,
                totalIncome.subtract(totalExpenses),
                income, expenses, income.subtract(expenses),
                transactions.findTop5ByUserIdOrderByTransactionDateDescIdDesc(userId).stream()
                        .map(TransactionResponse::from).toList(),
                transactions.expenseByCategory(userId, start, end),
                months(userId, month.minusMonths(5).atDay(1), end));
    }

    /** One report shape serves monthly, yearly, category, comparison and savings views. */
    public ReportResponse report(Long userId, LocalDate from, LocalDate to) {
        if (from.isAfter(to)) {
            throw new BadRequestException("'from' must not be after 'to'");
        }
        if (from.getYear() < 1900 || to.getYear() > 2999
                || ChronoUnit.MONTHS.between(YearMonth.from(from), YearMonth.from(to)) >= 120) {
            throw new BadRequestException("Choose a range of at most 10 years");
        }
        BigDecimal income = transactions.total(userId, TransactionType.INCOME, from, to);
        BigDecimal expenses = transactions.total(userId, TransactionType.EXPENSE, from, to);
        return new ReportResponse(from, to, income, expenses, income.subtract(expenses),
                transactions.expenseByCategory(userId, from, to),
                months(userId, from, to));
    }

    /** Includes months with no transactions (as zero) so charts have no gaps. */
    private List<MonthlySummary> months(Long userId, LocalDate from, LocalDate to) {
        List<MonthTypeTotal> rows = transactions.monthlyTotals(userId, from, to);
        List<MonthlySummary> result = new ArrayList<>();
        for (YearMonth m = YearMonth.from(from); !m.isAfter(YearMonth.from(to)); m = m.plusMonths(1)) {
            BigDecimal income = pick(rows, m, TransactionType.INCOME);
            BigDecimal expense = pick(rows, m, TransactionType.EXPENSE);
            result.add(new MonthlySummary(m, income, expense, income.subtract(expense)));
        }
        return result;
    }

    private BigDecimal pick(List<MonthTypeTotal> rows, YearMonth m, TransactionType type) {
        return rows.stream()
                .filter(r -> r.year() == m.getYear() && r.month() == m.getMonthValue() && r.type() == type)
                .map(MonthTypeTotal::total)
                .findFirst()
                .orElse(BigDecimal.ZERO);
    }
}
