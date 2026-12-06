package com.expense.service;

import com.expense.dto.*;
import com.expense.entity.*;
import com.expense.exception.*;
import com.expense.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.YearMonth;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@Transactional
public class BudgetService {

    private final BudgetRepository budgets;
    private final CategoryRepository categories;
    private final TransactionRepository transactions;
    private final UserRepository users;

    public BudgetService(BudgetRepository budgets, CategoryRepository categories,
                         TransactionRepository transactions, UserRepository users) {
        this.budgets = budgets;
        this.categories = categories;
        this.transactions = transactions;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public List<BudgetResponse> list(Long userId, YearMonth month) {
        return budgets.findByUserIdAndBudgetMonthOrderById(userId, month.atDay(1)).stream()
                .map(b -> toResponse(userId, b))
                .toList();
    }

    public BudgetResponse create(Long userId, BudgetRequest request) {
        Budget budget = new Budget();
        budget.setUser(users.getReferenceById(userId));
        apply(userId, budget, request);
        return toResponse(userId, budgets.save(budget));
    }

    public BudgetResponse update(Long userId, Long id, BudgetRequest request) {
        Budget budget = find(userId, id);
        apply(userId, budget, request);
        return toResponse(userId, budget);
    }

    public void delete(Long userId, Long id) {
        budgets.delete(find(userId, id));
    }

    private void apply(Long userId, Budget budget, BudgetRequest request) {
        Category category = null;
        if (request.categoryId() != null) {
            category = categories.findVisibleById(request.categoryId(), userId)
                    .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
            if (category.getType() != TransactionType.EXPENSE) {
                throw new BadRequestException("Budgets can only be set for expense categories");
            }
        }
        if (budgets.duplicate(userId, request.categoryId(), request.month().atDay(1), budget.getId())) {
            throw new ConflictException("A budget already exists for this category and month");
        }
        budget.setCategory(category);
        budget.setAmount(request.amount());
        budget.setBudgetMonth(request.month().atDay(1));
    }

    /** Spending is calculated on every read, so edits and deletes are reflected immediately. */
    private BudgetResponse toResponse(Long userId, Budget b) {
        YearMonth month = YearMonth.from(b.getBudgetMonth());
        Category category = b.getCategory();
        BigDecimal spent;
        if (category == null) {
            spent = transactions.total(userId, TransactionType.EXPENSE, month.atDay(1), month.atEndOfMonth());
        } else {
            Map<Long, BigDecimal> byCategory = transactions
                    .expenseByCategory(userId, month.atDay(1), month.atEndOfMonth()).stream()
                    .collect(Collectors.toMap(CategoryTotal::categoryId, CategoryTotal::total));
            spent = byCategory.getOrDefault(category.getId(), BigDecimal.ZERO);
        }
        return new BudgetResponse(b.getId(),
                category == null ? null : category.getId(),
                category == null ? "Overall" : category.getName(),
                month, b.getAmount(), spent, b.getAmount().subtract(spent),
                BudgetCalculator.percentUsed(spent, b.getAmount()),
                BudgetCalculator.status(spent, b.getAmount()));
    }

    private Budget find(Long userId, Long id) {
        return budgets.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Budget not found"));
    }
}
