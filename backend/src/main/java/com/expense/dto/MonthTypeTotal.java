package com.expense.dto;

import com.expense.entity.TransactionType;
import java.math.BigDecimal;

/** One row of a "group by year, month, type" query. */
public record MonthTypeTotal(Integer year, Integer month, TransactionType type, BigDecimal total) {
}
