package com.workforce.management.controller;

import com.workforce.management.entity.Employee;
import com.workforce.management.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/employee")
public class EmployeeProfileController {

    private final UserRepository userRepository;

    public EmployeeProfileController(
            UserRepository userRepository) {

        this.userRepository = userRepository;
    }

    @GetMapping("/me")
    public Employee getProfile(Authentication authentication) {

        String email = authentication.getName();

        var user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"));

        Employee employee = user.getEmployee();

        if (employee == null) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Employee profile not found");
        }

        return employee;
    }
}