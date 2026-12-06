package com.expense.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.YearMonth;

/** Leave categoryId null for the overall monthly budget. month looks like "2026-12". */
public record BudgetRequest(
        Long categoryId,
        @NotNull @DecimalMin("0.01") @Digits(integer = 10, fraction = 2) BigDecimal amount,
        @NotNull YearMonth month) {
}
