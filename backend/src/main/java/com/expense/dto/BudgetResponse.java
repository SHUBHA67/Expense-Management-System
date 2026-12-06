package com.expense.dto;

import java.math.BigDecimal;
import java.time.YearMonth;

public record BudgetResponse(Long id, Long categoryId, String categoryName, YearMonth month, BigDecimal amount,
                             BigDecimal spent, BigDecimal remaining, BigDecimal percentUsed, BudgetStatus status) {
}
