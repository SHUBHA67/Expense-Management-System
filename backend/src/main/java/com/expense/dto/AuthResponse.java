package com.expense.dto;


public record AuthResponse(String token, UserResponse user) {
}
