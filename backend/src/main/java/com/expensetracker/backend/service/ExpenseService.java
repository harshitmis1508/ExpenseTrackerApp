package com.expensetracker.backend.service;

import com.expensetracker.backend.dto.CategoryResponse;
import com.expensetracker.backend.dto.DashboardSummaryResponse;
import com.expensetracker.backend.dto.ExpenseRequest;
import com.expensetracker.backend.dto.ExpenseResponse;
import com.expensetracker.backend.exception.ResourceNotFoundException;
import com.expensetracker.backend.model.Category;
import com.expensetracker.backend.model.Expense;
import com.expensetracker.backend.model.User;
import com.expensetracker.backend.repository.CategoryRepository;
import com.expensetracker.backend.repository.ExpenseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final CategoryRepository categoryRepository;

    public List<ExpenseResponse> getAllForUser(Long userId) {
        return expenseRepository.findByUserIdOrderByDateDescCreatedAtDesc(userId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<ExpenseResponse> getByDateRange(Long userId, LocalDate start, LocalDate end) {
        return expenseRepository.findByUserIdAndDateBetweenOrderByDateDesc(userId, start, end)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<ExpenseResponse> getByCategory(Long userId, Long categoryId) {
        return expenseRepository.findByUserIdAndCategoryIdOrderByDateDesc(userId, categoryId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public ExpenseResponse create(User user, ExpenseRequest request) {
        Category category = categoryRepository.findByIdAndUserId(request.getCategoryId(), user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        Expense expense = Expense.builder()
                .title(request.getTitle())
                .amount(request.getAmount())
                .date(request.getDate())
                .note(request.getNote())
                .category(category)
                .user(user)
                .type(request.getType() != null ? request.getType() : Expense.TransactionType.EXPENSE)
                .paymentMethod(request.getPaymentMethod() != null ? request.getPaymentMethod() : Expense.PaymentMethod.CASH)
                .build();

        return toResponse(expenseRepository.save(expense));
    }

    @Transactional
    public ExpenseResponse update(User user, Long expenseId, ExpenseRequest request) {
        Expense expense = expenseRepository.findByIdAndUserId(expenseId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found"));

        Category category = categoryRepository.findByIdAndUserId(request.getCategoryId(), user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        expense.setTitle(request.getTitle());
        expense.setAmount(request.getAmount());
        expense.setDate(request.getDate());
        expense.setNote(request.getNote());
        expense.setCategory(category);
        if (request.getType() != null) expense.setType(request.getType());
        if (request.getPaymentMethod() != null) expense.setPaymentMethod(request.getPaymentMethod());

        return toResponse(expenseRepository.save(expense));
    }

    @Transactional
    public void delete(User user, Long expenseId) {
        expenseRepository.findByIdAndUserId(expenseId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found"));
        expenseRepository.deleteByIdAndUserId(expenseId, user.getId());
    }

    public DashboardSummaryResponse getDashboardSummary(Long userId) {
        List<Expense> all = expenseRepository.findByUserIdOrderByDateDescCreatedAtDesc(userId);

        BigDecimal totalIncome = all.stream()
                .filter(e -> e.getType() == Expense.TransactionType.INCOME)
                .map(Expense::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalExpense = all.stream()
                .filter(e -> e.getType() == Expense.TransactionType.EXPENSE)
                .map(Expense::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, BigDecimal> byCategory = all.stream()
                .filter(e -> e.getType() == Expense.TransactionType.EXPENSE)
                .collect(Collectors.groupingBy(
                        e -> e.getCategory().getName(),
                        Collectors.reducing(BigDecimal.ZERO, Expense::getAmount, BigDecimal::add)
                ));

        Map<String, String> categoryColors = all.stream()
                .collect(Collectors.toMap(
                        e -> e.getCategory().getName(),
                        e -> e.getCategory().getColor(),
                        (a, b) -> a
                ));

        List<DashboardSummaryResponse.CategoryBreakdown> breakdown = byCategory.entrySet().stream()
                .map(entry -> DashboardSummaryResponse.CategoryBreakdown.builder()
                        .categoryName(entry.getKey())
                        .color(categoryColors.getOrDefault(entry.getKey(), "#6C63FF"))
                        .total(entry.getValue())
                        .build())
                .sorted(Comparator.comparing(DashboardSummaryResponse.CategoryBreakdown::getTotal).reversed())
                .toList();

        List<ExpenseResponse> recent = all.stream()
                .limit(5)
                .map(this::toResponse)
                .toList();

        return DashboardSummaryResponse.builder()
                .totalIncome(totalIncome)
                .totalExpense(totalExpense)
                .balance(totalIncome.subtract(totalExpense))
                .categoryBreakdown(breakdown)
                .recentTransactions(recent)
                .build();
    }

    private ExpenseResponse toResponse(Expense expense) {
        return ExpenseResponse.builder()
                .id(expense.getId())
                .title(expense.getTitle())
                .amount(expense.getAmount())
                .date(expense.getDate())
                .note(expense.getNote())
                .type(expense.getType())
                .paymentMethod(expense.getPaymentMethod())
                .category(CategoryResponse.builder()
                        .id(expense.getCategory().getId())
                        .name(expense.getCategory().getName())
                        .color(expense.getCategory().getColor())
                        .icon(expense.getCategory().getIcon())
                        .build())
                .build();
    }
}
