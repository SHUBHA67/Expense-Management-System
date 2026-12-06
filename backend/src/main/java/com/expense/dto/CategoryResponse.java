package com.expense.dto;

import com.expense.entity.Category;
import com.expense.entity.TransactionType;

public record CategoryResponse(Long id, String name, TransactionType type, boolean predefined) {
    public static CategoryResponse from(Category c) {
        return new CategoryResponse(c.getId(), c.getName(), c.getType(), c.getUser() == null);
    }
}
