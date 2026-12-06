package com.expense.controller;

import com.expense.dto.*;
import com.expense.entity.TransactionType;
import com.expense.security.AppUserDetails;
import com.expense.service.TransactionService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/transactions")
public class TransactionHistoryController {

    private final TransactionService service;

    public TransactionHistoryController(TransactionService service) {
        this.service = service;
    }

    @GetMapping
    public PageResponse<TransactionResponse> history(
            @AuthenticationPrincipal AppUserDetails me,
            @RequestParam(name = "type", required = false) TransactionType type,
            TransactionFilter filter) {
        return service.search(me.id(), type, filter);
    }
}
