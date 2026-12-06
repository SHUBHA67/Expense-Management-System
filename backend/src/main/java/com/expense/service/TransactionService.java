package com.expense.service;

import com.expense.dto.*;
import com.expense.entity.*;
import com.expense.exception.*;
import com.expense.repository.*;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Income and expenses are the same table, told apart by TransactionType. */
@Service
@Transactional
public class TransactionService {

    private final TransactionRepository transactions;
    private final CategoryRepository categories;
    private final UserRepository users;

    public TransactionService(TransactionRepository transactions, CategoryRepository categories,
                              UserRepository users) {
        this.transactions = transactions;
        this.categories = categories;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public PageResponse<TransactionResponse> search(Long userId, TransactionType type, TransactionFilter f) {
        if (f.from() != null && f.to() != null && f.from().isAfter(f.to())) {
            throw new BadRequestException("'from' must not be after 'to'");
        }
        int page = f.page() == null ? 0 : Math.max(f.page(), 0);
        int size = f.size() == null ? 10 : Math.min(Math.max(f.size(), 1), 100);
        // Only these two columns can be sorted on.
        String property = "amount".equalsIgnoreCase(f.sortBy()) ? "amount" : "transactionDate";
        Sort.Direction direction = "asc".equalsIgnoreCase(f.direction()) ? Sort.Direction.ASC : Sort.Direction.DESC;
        Sort sort = Sort.by(direction, property).and(Sort.by(direction, "id"));
        String search = f.search() == null || f.search().isBlank() ? null : f.search().trim();

        return PageResponse.from(transactions
                .search(userId, type, f.categoryId(), f.from(), f.to(), f.minAmount(), f.maxAmount(), search,
                        PageRequest.of(page, size, sort))
                .map(TransactionResponse::from));
    }

    @Transactional(readOnly = true)
    public TransactionResponse get(Long userId, TransactionType type, Long id) {
        return TransactionResponse.from(find(userId, type, id));
    }

    public TransactionResponse create(Long userId, TransactionType type, TransactionRequest request) {
        Transaction transaction = new Transaction();
        transaction.setUser(users.getReferenceById(userId));
        transaction.setTransactionType(type);
        apply(userId, transaction, request);
        return TransactionResponse.from(transactions.save(transaction));
    }

    public TransactionResponse update(Long userId, TransactionType type, Long id, TransactionRequest request) {
        Transaction transaction = find(userId, type, id);
        apply(userId, transaction, request);
        return TransactionResponse.from(transaction);
    }

    public void delete(Long userId, TransactionType type, Long id) {
        transactions.delete(find(userId, type, id));
    }

    private void apply(Long userId, Transaction transaction, TransactionRequest request) {
        Category category = categories.findVisibleById(request.categoryId(), userId)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        if (category.getType() != transaction.getTransactionType()) {
            throw new BadRequestException("Category type does not match the transaction type");
        }
        transaction.setCategory(category);
        transaction.setAmount(request.amount());
        transaction.setDescription(request.description() == null ? null : request.description().trim());
        transaction.setTransactionDate(request.transactionDate());
    }

    private Transaction find(Long userId, TransactionType type, Long id) {
        return transactions.findByIdAndUserId(id, userId)
                .filter(t -> t.getTransactionType() == type)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));
    }
}
