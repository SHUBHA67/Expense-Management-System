package com.expense.dto;

import java.math.BigDecimal;

public record CategoryTotal(Long categoryId, String categoryName, BigDecimal total) {
}
