package com.workforce.management.controller;

import com.workforce.management.entity.LeaveRequest;
import com.workforce.management.service.LeaveService;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;

import java.util.List;

@RestController
public class LeaveController {

    private final LeaveService leaveService;

    public LeaveController(LeaveService leaveService) {
        this.leaveService = leaveService;
    }

    @PostMapping("/employee/leaves")
    @ResponseStatus(HttpStatus.CREATED)
    public LeaveRequest applyLeave(
            @RequestBody LeaveRequest request,
            Authentication authentication) {

        return leaveService.applyLeave(
                authentication.getName(), request);
    }

    @GetMapping("/employee/leaves")
    public List<LeaveRequest> getMyLeaves(
            Authentication authentication) {

        return leaveService.getMyLeaves(
                authentication.getName());
    }

    @GetMapping("/admin/leaves")
    public List<LeaveRequest> getAllLeaves() {

        return leaveService.getAllLeaves();
    }

    @PutMapping("/admin/leaves/{id}/approve")
    public LeaveRequest approveLeave(@PathVariable Long id) {

        return leaveService.updateStatus(id, "APPROVED");
    }

    @PutMapping("/admin/leaves/{id}/reject")
    public LeaveRequest rejectLeave(@PathVariable Long id) {

        return leaveService.updateStatus(id, "REJECTED");
    }
}