package com.expensetracker.backend.controller;

import com.expensetracker.backend.dto.DashboardSummaryResponse;
import com.expensetracker.backend.model.User;
import com.expensetracker.backend.service.ExpenseService;
import com.expensetracker.backend.security.CurrentUser;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final ExpenseService expenseService;

    @GetMapping("/summary")
    public ResponseEntity<DashboardSummaryResponse> getSummary(@CurrentUser User user) {
        return ResponseEntity.ok(expenseService.getDashboardSummary(user.getId()));
    }
}
