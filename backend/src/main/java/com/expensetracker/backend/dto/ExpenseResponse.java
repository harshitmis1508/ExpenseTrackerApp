package com.expensetracker.backend.dto;

import com.expensetracker.backend.model.Expense;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExpenseResponse {
    private Long id;
    private String title;
    private BigDecimal amount;
    private LocalDate date;
    private String note;
    private Expense.TransactionType type;
    private Expense.PaymentMethod paymentMethod;
    private CategoryResponse category;
}
