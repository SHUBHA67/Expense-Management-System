package com.expense.controller;

import com.expense.dto.*;
import com.expense.security.AppUserDetails;
import com.expense.service.BudgetService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.time.YearMonth;
import java.util.List;

@RestController
@RequestMapping("/api/budgets")
public class BudgetController {

    private final BudgetService budgetService;

    public BudgetController(BudgetService budgetService) {
        this.budgetService = budgetService;
    }

    @GetMapping
    public List<BudgetResponse> list(@AuthenticationPrincipal AppUserDetails me,
                                     @RequestParam("month") @DateTimeFormat(pattern = "yyyy-MM") YearMonth month) {
        return budgetService.list(me.id(), month);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BudgetResponse create(@AuthenticationPrincipal AppUserDetails me,
                                 @Valid @RequestBody BudgetRequest request) {
        return budgetService.create(me.id(), request);
    }

    @PutMapping("/{id}")
    public BudgetResponse update(@AuthenticationPrincipal AppUserDetails me, @PathVariable("id") Long id,
                                 @Valid @RequestBody BudgetRequest request) {
        return budgetService.update(me.id(), id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal AppUserDetails me, @PathVariable("id") Long id) {
        budgetService.delete(me.id(), id);
    }
}
