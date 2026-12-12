package com.workforce.management.service;

import com.workforce.management.entity.Employee;
import com.workforce.management.entity.User;
import com.workforce.management.repository.EmployeeRepository;
import com.workforce.management.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;

@Service
public class EmployeeAccountService {

    private final EmployeeRepository employeeRepository;

    private final UserRepository userRepository;

    private final PasswordEncoder passwordEncoder;

    public EmployeeAccountService(
            EmployeeRepository employeeRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.employeeRepository = employeeRepository;

        this.userRepository = userRepository;

        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public void createAccount(Long employeeId, String password) {

        Employee employee = employeeRepository
                .findById(employeeId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Employee not found"));

        if (employee.getEmail() == null ||
                employee.getEmail().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Employee email is required");
        }

        if (userRepository.findByEmail(
                employee.getEmail()).isPresent()) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Login account already exists");
        }

        if (password == null ||
                password.isBlank() ||
                password.length() < 12 ||
                password.getBytes(StandardCharsets.UTF_8).length > 72) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Password must contain at least 12 characters "
                            + "and must not exceed 72 bytes");
        }

        User user = new User();

        user.setEmail(employee.getEmail());

        user.setPassword(
                passwordEncoder.encode(password));

        user.setRole("EMPLOYEE");

        user.setEmployee(employee);

        userRepository.save(user);
    }
}