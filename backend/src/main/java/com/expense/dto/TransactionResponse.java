package com.expense.dto;

import com.expense.entity.Transaction;
import com.expense.entity.TransactionType;
import java.math.BigDecimal;
import java.time.LocalDate;

public record TransactionResponse(Long id, Long categoryId, String categoryName, BigDecimal amount,
                                  TransactionType transactionType, String description, LocalDate transactionDate) {
    public static TransactionResponse from(Transaction t) {
        return new TransactionResponse(t.getId(), t.getCategory().getId(), t.getCategory().getName(),
                t.getAmount(), t.getTransactionType(), t.getDescription(), t.getTransactionDate());
    }
}
