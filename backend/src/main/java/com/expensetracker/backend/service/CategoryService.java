package com.expensetracker.backend.service;

import com.expensetracker.backend.dto.CategoryRequest;
import com.expensetracker.backend.dto.CategoryResponse;
import com.expensetracker.backend.exception.DuplicateResourceException;
import com.expensetracker.backend.exception.ResourceNotFoundException;
import com.expensetracker.backend.model.Category;
import com.expensetracker.backend.model.User;
import com.expensetracker.backend.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public List<CategoryResponse> getAllForUser(Long userId) {
        return categoryRepository.findByUserIdOrderByNameAsc(userId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public CategoryResponse create(User user, CategoryRequest request) {
        if (categoryRepository.existsByNameIgnoreCaseAndUserId(request.getName(), user.getId())) {
            throw new DuplicateResourceException("Category '" + request.getName() + "' already exists");
        }

        Category category = Category.builder()
                .name(request.getName())
                .color(request.getColor() != null ? request.getColor() : "#6C63FF")
                .icon(request.getIcon() != null ? request.getIcon() : "pricetag-outline")
                .user(user)
                .build();

        return toResponse(categoryRepository.save(category));
    }

    @Transactional
    public CategoryResponse update(User user, Long categoryId, CategoryRequest request) {
        Category category = categoryRepository.findByIdAndUserId(categoryId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        category.setName(request.getName());
        if (request.getColor() != null) category.setColor(request.getColor());
        if (request.getIcon() != null) category.setIcon(request.getIcon());

        return toResponse(categoryRepository.save(category));
    }

    @Transactional
    public void delete(User user, Long categoryId) {
        Category category = categoryRepository.findByIdAndUserId(categoryId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        categoryRepository.delete(category);
    }

    private CategoryResponse toResponse(Category category) {
        return CategoryResponse.builder()
                .id(category.getId())
                .name(category.getName())
                .color(category.getColor())
                .icon(category.getIcon())
                .build();
    }
}
