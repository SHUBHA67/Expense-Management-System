package com.expense.service;

import com.expense.dto.BudgetStatus;
import org.junit.jupiter.api.Test;
import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.assertEquals;

class BudgetCalculatorTest {

    private final BigDecimal budget = new BigDecimal("1000.00");

    private BudgetStatus statusFor(String spent) {
        return BudgetCalculator.status(new BigDecimal(spent), budget);
    }

    @Test
    void belowEightyPercentIsOk() {
        assertEquals(BudgetStatus.OK, statusFor("799.99"));
    }

    @Test
    void eightyToHundredPercentIsWarning() {
        assertEquals(BudgetStatus.WARNING, statusFor("800.00"));
        assertEquals(BudgetStatus.WARNING, statusFor("1000.00"));
    }

    @Test
    void aboveHundredPercentIsExceeded() {
        assertEquals(BudgetStatus.EXCEEDED, statusFor("1000.01"));
    }

    @Test
    void percentIsRoundedToTwoPlaces() {
        assertEquals(new BigDecimal("33.33"),
                BudgetCalculator.percentUsed(BigDecimal.ONE, new BigDecimal("3")));
    }
}
