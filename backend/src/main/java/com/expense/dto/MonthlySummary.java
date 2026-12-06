package com.expense.dto;

import java.math.BigDecimal;
import java.time.YearMonth;

public record MonthlySummary(YearMonth month, BigDecimal income, BigDecimal expense, BigDecimal savings) {
}
