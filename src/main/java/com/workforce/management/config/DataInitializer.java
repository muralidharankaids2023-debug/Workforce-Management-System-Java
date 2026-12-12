package com.workforce.management.config;

import com.workforce.management.entity.User;
import com.workforce.management.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {

    @Bean
    public CommandLineRunner initializeUsers(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        return args -> {

            String email = "admin@workforce.com";
            String password = System.getenv("ADMIN_PASSWORD");

            if (userRepository.findByEmail(email).isEmpty()) {

                if (password == null || password.length() < 12) {
                    throw new IllegalStateException(
                            "Set ADMIN_PASSWORD with at least 12 characters");
                }

                User admin = new User();

                admin.setEmail(email);
                admin.setPassword(passwordEncoder.encode(password));
                admin.setRole("ADMIN");

                userRepository.save(admin);

                System.out.println("Admin account created successfully");
            }
        };
    }
}