package com.workforce.management.controller;

import com.workforce.management.service.PayslipService;
import com.workforce.management.service.PayslipService.PayslipDetails;

import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.security.core.Authentication;
import org.springframework.http.*;

import java.util.List;
import java.io.IOException;

@RestController
public class PayslipController {

    private final PayslipService payslipService;

    public PayslipController(PayslipService payslipService) {
        this.payslipService = payslipService;
    }

    public record PayslipRequest(int month, int year) {
    }

    @PostMapping("/employee/payslips")
    @ResponseStatus(HttpStatus.CREATED)
    public PayslipDetails requestPayslip(
            @RequestBody PayslipRequest request,
            Authentication authentication) {

        return payslipService.requestPayslip(
                authentication.getName(),
                request.month(),
                request.year());
    }

    @GetMapping("/employee/payslips")
    public List<PayslipDetails> getMyPayslips(
            Authentication authentication) {

        return payslipService.getMyPayslips(
                authentication.getName());
    }

    @GetMapping("/admin/payslips")
    public List<PayslipDetails> getAllPayslips() {

        return payslipService.getAllPayslips();
    }

    @PostMapping("/admin/payslips/{id}/upload")
    public PayslipDetails uploadPayslip(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file)
            throws IOException {

        return payslipService.uploadPayslip(id, file);
    }

    @GetMapping("/employee/payslips/{id}/download")
    public ResponseEntity<byte[]> downloadPayslip(
            @PathVariable Long id,
            Authentication authentication) {

        byte[] data = payslipService.downloadPayslip(
                authentication.getName(), id);

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=payslip-" + id + ".pdf")
                .header(HttpHeaders.CACHE_CONTROL, "no-store")
                .body(data);
    }
}