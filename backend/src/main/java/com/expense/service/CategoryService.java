package com.expense.service;

import com.expense.dto.*;
import com.expense.entity.Category;
import com.expense.entity.TransactionType;
import com.expense.exception.*;
import com.expense.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@Transactional
public class CategoryService {

    private final CategoryRepository categories;
    private final TransactionRepository transactions;
    private final BudgetRepository budgets;
    private final UserRepository users;

    public CategoryService(CategoryRepository categories, TransactionRepository transactions,
                           BudgetRepository budgets, UserRepository users) {
        this.categories = categories;
        this.transactions = transactions;
        this.budgets = budgets;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> list(Long userId, TransactionType type) {
        return categories.findVisible(userId, type).stream().map(CategoryResponse::from).toList();
    }

    public CategoryResponse create(Long userId, CategoryRequest request) {
        String name = request.name().trim();
        if (categories.nameTaken(userId, request.type(), name, null)) {
            throw new ConflictException("Category already exists");
        }
        Category category = new Category();
        category.setUser(users.getReferenceById(userId));
        category.setName(name);
        category.setType(request.type());
        return CategoryResponse.from(categories.save(category));
    }

    public CategoryResponse update(Long userId, Long id, CategoryRequest request) {
        Category category = findOwned(userId, id);
        if (category.getType() != request.type()) {
            throw new BadRequestException("Category type cannot be changed");
        }
        String name = request.name().trim();
        if (categories.nameTaken(userId, request.type(), name, id)) {
            throw new ConflictException("Category already exists");
        }
        category.setName(name);
        return CategoryResponse.from(category);
    }

    /** A used category can be deleted only if its transactions are moved to another one. */
    public void delete(Long userId, Long id, Long reassignTo) {
        Category category = findOwned(userId, id);
        if (budgets.existsByCategoryId(id)) {
            throw new ConflictException("Delete this category's budgets first");
        }
        if (transactions.existsByCategoryId(id)) {
            if (reassignTo == null) {
                throw new ConflictException("Category is in use. Pass ?reassignTo=<categoryId>");
            }
            Category target = categories.findVisibleById(reassignTo, userId)
                    .orElseThrow(() -> new ResourceNotFoundException("Target category not found"));
            if (target.getId().equals(id) || target.getType() != category.getType()) {
                throw new BadRequestException("Target must be a different category of the same type");
            }
            transactions.reassignCategory(userId, id, target);
        }
        categories.deleteById(id);
    }

    private Category findOwned(Long userId, Long id) {
        Category category = categories.findVisibleById(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        if (category.getUser() == null) {
            throw new BadRequestException("Predefined categories cannot be changed");
        }
        return category;
    }
}
