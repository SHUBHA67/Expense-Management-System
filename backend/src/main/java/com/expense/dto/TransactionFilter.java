package com.expense.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import org.springframework.format.annotation.DateTimeFormat;

/** Optional query-string filters, e.g. ?from=2026-12-01&categoryId=6&sortBy=amount */
public record TransactionFilter(
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
        Long categoryId,
        BigDecimal minAmount,
        BigDecimal maxAmount,
        String search,
        Integer page,
        Integer size,
        String sortBy,
        String direction) {
}
