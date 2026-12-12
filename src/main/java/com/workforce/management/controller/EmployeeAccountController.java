package com.workforce.management.controller;

import com.workforce.management.dto.EmployeeAccountRequest;
import com.workforce.management.service.EmployeeAccountService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/employees")
public class EmployeeAccountController {

    private final EmployeeAccountService employeeAccountService;

    public EmployeeAccountController(
            EmployeeAccountService employeeAccountService) {

        this.employeeAccountService = employeeAccountService;
    }

    @PostMapping("/{id}/account")
    @ResponseStatus(HttpStatus.CREATED)
    public void createAccount(
            @PathVariable("id") Long id,
            @Valid @RequestBody EmployeeAccountRequest request) {

        employeeAccountService.createAccount(
                id,
                request.getPassword());
    }
}