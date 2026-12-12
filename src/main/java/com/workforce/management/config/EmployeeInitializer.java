package com.workforce.management.config;

import com.workforce.management.entity.Employee;
import com.workforce.management.entity.User;
import com.workforce.management.repository.EmployeeRepository;
import com.workforce.management.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.support.TransactionTemplate;

@Configuration
public class EmployeeInitializer {

    @Bean
    public CommandLineRunner initializeEmployee(
            EmployeeRepository employeeRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            TransactionTemplate transactionTemplate) {

        return args -> {
            String email = "employee@workforce.com";
            String password = System.getenv("EMPLOYEE_PASSWORD");

            if (password == null || password.length() < 12) {
                return;
            }

            transactionTemplate.executeWithoutResult(status -> {

                if (userRepository.findByEmail(email).isEmpty()) {

                    Employee employee = new Employee();
                    employee.setName("Test Employee");
                    employee.setEmail(email);
                    employee.setDepartment("IT");
                    employee.setDesignation("Developer");
                    employee.setAddress("Chennai");

                    employee = employeeRepository.save(employee);

                    User user = new User();
                    user.setEmail(email);
                    user.setPassword(passwordEncoder.encode(password));
                    user.setRole("EMPLOYEE");
                    user.setEmployee(employee);

                    userRepository.save(user);

                    System.out.println(
                            "Employee account created successfully");
                }
            });
        };
    }
}