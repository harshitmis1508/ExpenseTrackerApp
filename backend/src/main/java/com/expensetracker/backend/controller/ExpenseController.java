package com.expensetracker.backend.controller;

import com.expensetracker.backend.dto.ExpenseRequest;
import com.expensetracker.backend.dto.ExpenseResponse;
import com.expensetracker.backend.model.User;
import com.expensetracker.backend.service.ExpenseService;
import com.expensetracker.backend.security.CurrentUser;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/expenses")
@RequiredArgsConstructor
public class ExpenseController {

    private final ExpenseService expenseService;

    @GetMapping
    public ResponseEntity<List<ExpenseResponse>> getAll(
            @CurrentUser User user,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) Long categoryId) {

        if (startDate != null && endDate != null) {
            return ResponseEntity.ok(expenseService.getByDateRange(user.getId(), startDate, endDate));
        }
        if (categoryId != null) {
            return ResponseEntity.ok(expenseService.getByCategory(user.getId(), categoryId));
        }
        return ResponseEntity.ok(expenseService.getAllForUser(user.getId()));
    }

    @PostMapping
    public ResponseEntity<ExpenseResponse> create(@CurrentUser User user,
                                                    @Valid @RequestBody ExpenseRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(expenseService.create(user, request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ExpenseResponse> update(@CurrentUser User user,
                                                    @PathVariable Long id,
                                                    @Valid @RequestBody ExpenseRequest request) {
        return ResponseEntity.ok(expenseService.update(user, id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@CurrentUser User user, @PathVariable Long id) {
        expenseService.delete(user, id);
        return ResponseEntity.noContent().build();
    }
}
