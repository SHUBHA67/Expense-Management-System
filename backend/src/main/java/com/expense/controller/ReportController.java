package com.expense.controller;

import com.expense.dto.*;
import com.expense.exception.BadRequestException;
import com.expense.security.AppUserDetails;
import com.expense.service.ReportService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.time.YearMonth;

@RestController
@RequestMapping("/api")
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping("/dashboard")
    public DashboardResponse dashboard(
            @AuthenticationPrincipal AppUserDetails me,
            @RequestParam(name = "month", required = false) @DateTimeFormat(pattern = "yyyy-MM") YearMonth month) {
        return reportService.dashboard(me.id(), month == null ? YearMonth.now() : month);
    }

    @GetMapping("/reports/monthly")
    public ReportResponse monthly(@AuthenticationPrincipal AppUserDetails me,
                                  @RequestParam("month") @DateTimeFormat(pattern = "yyyy-MM") YearMonth month) {
        return reportService.report(me.id(), month.atDay(1), month.atEndOfMonth());
    }

    @GetMapping("/reports/yearly")
    public ReportResponse yearly(@AuthenticationPrincipal AppUserDetails me, @RequestParam("year") int year) {
        if (year < 1900 || year > 2999) {
            throw new BadRequestException("Year must be between 1900 and 2999");
        }
        return reportService.report(me.id(), LocalDate.of(year, 1, 1), LocalDate.of(year, 12, 31));
    }

    /** Category-wise, income vs expense and savings for any date range. */
    @GetMapping("/reports/range")
    public ReportResponse range(
            @AuthenticationPrincipal AppUserDetails me,
            @RequestParam("from") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam("to") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return reportService.report(me.id(), from, to);
    }
}
