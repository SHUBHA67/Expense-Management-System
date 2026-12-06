package com.expense.dto;

import jakarta.validation.constraints.*;
import com.expense.entity.TransactionType;

public record CategoryRequest(
        @NotBlank @Size(max = 50) String name,
        @NotNull TransactionType type) {
}
