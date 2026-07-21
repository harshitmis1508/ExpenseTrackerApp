package com.expensetracker.backend.controller;

import com.expensetracker.backend.dto.CategoryRequest;
import com.expensetracker.backend.dto.CategoryResponse;
import com.expensetracker.backend.model.User;
import com.expensetracker.backend.service.CategoryService;
import com.expensetracker.backend.security.CurrentUser;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService categoryService;

    @GetMapping
    public ResponseEntity<List<CategoryResponse>> getAll(@CurrentUser User user) {
        return ResponseEntity.ok(categoryService.getAllForUser(user.getId()));
    }

    @PostMapping
    public ResponseEntity<CategoryResponse> create(@CurrentUser User user,
                                                     @Valid @RequestBody CategoryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(categoryService.create(user, request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CategoryResponse> update(@CurrentUser User user,
                                                     @PathVariable Long id,
                                                     @Valid @RequestBody CategoryRequest request) {
        return ResponseEntity.ok(categoryService.update(user, id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@CurrentUser User user, @PathVariable Long id) {
        categoryService.delete(user, id);
        return ResponseEntity.noContent().build();
    }
}
