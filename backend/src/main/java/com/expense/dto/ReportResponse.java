package com.expense.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record ReportResponse(LocalDate from, LocalDate to, BigDecimal totalIncome, BigDecimal totalExpenses,
                             BigDecimal savings, List<CategoryTotal> expenseByCategory,
                             List<MonthlySummary> months) {
}
