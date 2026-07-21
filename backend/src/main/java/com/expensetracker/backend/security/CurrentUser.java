package com.expensetracker.backend.security;

import java.lang.annotation.*;

/**
 * Injects the currently authenticated User entity directly into a controller method
 * parameter, resolved from the JWT subject by CurrentUserArgumentResolver.
 */
@Target(ElementType.PARAMETER)
@Retention(RetentionPolicy.RUNTIME)
public @interface CurrentUser {
}
