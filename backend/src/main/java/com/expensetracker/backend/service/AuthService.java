package com.expensetracker.backend.service;

import com.expensetracker.backend.dto.AuthResponse;
import com.expensetracker.backend.dto.LoginRequest;
import com.expensetracker.backend.dto.RegisterRequest;
import com.expensetracker.backend.exception.DuplicateResourceException;
import com.expensetracker.backend.model.Category;
import com.expensetracker.backend.model.User;
import com.expensetracker.backend.repository.CategoryRepository;
import com.expensetracker.backend.repository.UserRepository;
import com.expensetracker.backend.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;

    // Sensible default categories so a new user's app isn't empty on first login.
    private static final List<String[]> DEFAULT_CATEGORIES = List.of(
            new String[]{"Food & Dining", "#FF6B6B", "restaurant-outline"},
            new String[]{"Transportation", "#4ECDC4", "car-outline"},
            new String[]{"Shopping", "#FFD93D", "cart-outline"},
            new String[]{"Entertainment", "#A66CFF", "film-outline"},
            new String[]{"Bills & Utilities", "#45AAF2", "receipt-outline"},
            new String[]{"Health", "#FF8FA3", "medkit-outline"},
            new String[]{"Groceries", "#6BCB77", "basket-outline"},
            new String[]{"Salary", "#2ECC71", "cash-outline"},
            new String[]{"Other", "#95A5A6", "ellipsis-horizontal-outline"}
    );

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("An account with this email already exists");
        }

        User user = User.builder()
                .fullName(request.getFullName())
                .email(request.getEmail().toLowerCase())
                .password(passwordEncoder.encode(request.getPassword()))
                .currency("INR")
                .build();

        User savedUser = userRepository.save(user);

        for (String[] cat : DEFAULT_CATEGORIES) {
            categoryRepository.save(Category.builder()
                    .name(cat[0])
                    .color(cat[1])
                    .icon(cat[2])
                    .user(savedUser)
                    .build());
        }

        String token = jwtUtil.generateToken(
                org.springframework.security.core.userdetails.User
                        .withUsername(savedUser.getEmail())
                        .password(savedUser.getPassword())
                        .authorities("USER")
                        .build()
        );

        return AuthResponse.builder()
                .token(token)
                .userId(savedUser.getId())
                .fullName(savedUser.getFullName())
                .email(savedUser.getEmail())
                .currency(savedUser.getCurrency())
                .build();
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail().toLowerCase(), request.getPassword())
        );

        User user = userRepository.findByEmail(request.getEmail().toLowerCase())
                .orElseThrow(() -> new org.springframework.security.authentication.BadCredentialsException("Invalid credentials"));

        UserDetails userDetails = org.springframework.security.core.userdetails.User
                .withUsername(user.getEmail())
                .password(user.getPassword())
                .authorities("USER")
                .build();

        String token = jwtUtil.generateToken(userDetails);

        return AuthResponse.builder()
                .token(token)
                .userId(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .currency(user.getCurrency())
                .build();
    }
}
