package com.expense.controller;

import com.expense.dto.*;
import com.expense.entity.TransactionType;
import com.expense.security.AppUserDetails;
import com.expense.service.TransactionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/expenses")
public class ExpenseController {

    private static final TransactionType TYPE = TransactionType.EXPENSE;

    private final TransactionService service;

    public ExpenseController(TransactionService service) {
        this.service = service;
    }

    @GetMapping
    public PageResponse<TransactionResponse> list(@AuthenticationPrincipal AppUserDetails me,
                                                  TransactionFilter filter) {
        return service.search(me.id(), TYPE, filter);
    }

    @GetMapping("/{id}")
    public TransactionResponse get(@AuthenticationPrincipal AppUserDetails me, @PathVariable("id") Long id) {
        return service.get(me.id(), TYPE, id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TransactionResponse create(@AuthenticationPrincipal AppUserDetails me,
                                      @Valid @RequestBody TransactionRequest request) {
        return service.create(me.id(), TYPE, request);
    }

    @PutMapping("/{id}")
    public TransactionResponse update(@AuthenticationPrincipal AppUserDetails me, @PathVariable("id") Long id,
                                      @Valid @RequestBody TransactionRequest request) {
        return service.update(me.id(), TYPE, id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal AppUserDetails me, @PathVariable("id") Long id) {
        service.delete(me.id(), TYPE, id);
    }
}
