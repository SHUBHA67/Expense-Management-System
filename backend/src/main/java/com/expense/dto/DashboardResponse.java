package com.expense.dto;

import java.math.BigDecimal;
import java.time.YearMonth;
import java.util.List;

public record DashboardResponse(YearMonth month, BigDecimal totalIncome, BigDecimal totalExpenses,
                                BigDecimal availableBalance, BigDecimal monthlyIncome, BigDecimal monthlyExpenses,
                                BigDecimal monthlySavings, List<TransactionResponse> recentTransactions,
                                List<CategoryTotal> expenseByCategory, List<MonthlySummary> incomeVsExpense) {
}
