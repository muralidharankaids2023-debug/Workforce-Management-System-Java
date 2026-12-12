package com.workforce.management.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class EmployeeAccountRequest {

    @NotBlank(message = "Password is required")
    @Size(min = 12, max = 72, message = "Password must contain 12 to 72 characters")
    private String password;

    public EmployeeAccountRequest() {
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }
}