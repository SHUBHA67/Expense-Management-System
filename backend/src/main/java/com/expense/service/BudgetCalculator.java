package com.expense.service;

import com.expense.dto.BudgetStatus;
import java.math.BigDecimal;
import java.math.RoundingMode;

/** Plain Java, so it can be unit tested without Spring or a database. */
public final class BudgetCalculator {

    private static final BigDecimal HUNDRED = new BigDecimal("100");
    private static final BigDecimal WARNING_RATIO = new BigDecimal("0.80");

    private BudgetCalculator() {
    }

    public static BigDecimal percentUsed(BigDecimal spent, BigDecimal budget) {
        return spent.multiply(HUNDRED).divide(budget, 2, RoundingMode.HALF_UP);
    }

    /** WARNING from 80% up to and including 100%; EXCEEDED above 100%. Uses exact amounts, not the rounded percent. */
    public static BudgetStatus status(BigDecimal spent, BigDecimal budget) {
        if (spent.compareTo(budget) > 0) {
            return BudgetStatus.EXCEEDED;
        }
        return spent.compareTo(budget.multiply(WARNING_RATIO)) >= 0 ? BudgetStatus.WARNING : BudgetStatus.OK;
    }
}
