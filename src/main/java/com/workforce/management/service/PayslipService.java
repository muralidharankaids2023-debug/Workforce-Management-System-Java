package com.workforce.management.service;

import com.workforce.management.entity.Employee;
import com.workforce.management.entity.User;
import com.workforce.management.entity.Payslip;
import com.workforce.management.repository.PayslipRepository;
import com.workforce.management.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.time.YearMonth;
import java.io.IOException;
import java.nio.charset.StandardCharsets;

@Service
public class PayslipService {

    private final PayslipRepository payslipRepository;
    private final UserRepository userRepository;

    public PayslipService(
            PayslipRepository payslipRepository,
            UserRepository userRepository) {

        this.payslipRepository = payslipRepository;
        this.userRepository = userRepository;
    }

    public record PayslipDetails(
            Long id,
            Long employeeId,
            String employeeName,
            int month,
            int year,
            String status) {
    }

    private PayslipDetails toDetails(Payslip payslip) {

        return new PayslipDetails(
                payslip.getId(),
                payslip.getEmployee().getId(),
                payslip.getEmployee().getName(),
                payslip.getMonth(),
                payslip.getYear(),
                payslip.getStatus());
    }

    private Employee getEmployee(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        if (user.getEmployee() == null) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Employee account required");
        }

        return user.getEmployee();
    }

    @Transactional
    public PayslipDetails requestPayslip(
            String email, int month, int year) {

        Employee employee = getEmployee(email);

        if (month < 1 || month > 12 ||
                year < 2000 ||
                year > YearMonth.now().getYear()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid month or year");
        }

        if (YearMonth.of(year, month)
                .isAfter(YearMonth.now())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Future month is not allowed");
        }

        if (payslipRepository
                .existsByEmployeeIdAndMonthAndYear(
                        employee.getId(), month, year)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Payslip already requested");
        }

        Payslip payslip = new Payslip();

        payslip.setEmployee(employee);
        payslip.setMonth(month);
        payslip.setYear(year);
        payslip.setStatus("PENDING");

        return toDetails(payslipRepository.save(payslip));
    }

    @Transactional(readOnly = true)
    public List<PayslipDetails> getMyPayslips(String email) {

        Employee employee = getEmployee(email);

        return payslipRepository
                .findByEmployeeId(employee.getId())
                .stream()
                .map(this::toDetails)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PayslipDetails> getAllPayslips() {

        return payslipRepository.findAll()
                .stream()
                .map(this::toDetails)
                .toList();
    }

    @Transactional
    public PayslipDetails uploadPayslip(
            Long id, MultipartFile file) throws IOException {

        Payslip payslip = payslipRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Payslip request not found"));

        if (!"PENDING".equals(payslip.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Payslip already uploaded");
        }

        if (file.isEmpty() ||
                file.getSize() > 5 * 1024 * 1024) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Upload a PDF up to 5 MB");
        }

        byte[] data = file.getBytes();

        if (data.length < 5 ||
                !new String(data, 0, 5,
                        StandardCharsets.US_ASCII).equals("%PDF-")) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid PDF file");
        }

        payslip.setPdfData(data);
        payslip.setStatus("AVAILABLE");

        return toDetails(payslipRepository.save(payslip));
    }

    @Transactional(readOnly = true)
    public byte[] downloadPayslip(String email, Long id) {

        Employee employee = getEmployee(email);

        Payslip payslip = payslipRepository
                .findByIdAndEmployeeId(id, employee.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Payslip not found"));

        if (!"AVAILABLE".equals(payslip.getStatus()) ||
                payslip.getPdfData() == null) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Payslip is not available");
        }

        return payslip.getPdfData();
    }
}