package com.expense.dto;

import jakarta.validation.constraints.*;

public record UpdateProfileRequest(@NotBlank @Size(max = 100) String fullName) {
}
