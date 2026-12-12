package com.workforce.management.service;

import com.workforce.management.entity.Employee;
import com.workforce.management.entity.User;
import com.workforce.management.entity.LeaveRequest;
import com.workforce.management.repository.LeaveRepository;
import com.workforce.management.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class LeaveService {

    private final LeaveRepository leaveRepository;
    private final UserRepository userRepository;

    public LeaveService(
            LeaveRepository leaveRepository,
            UserRepository userRepository) {

        this.leaveRepository = leaveRepository;
        this.userRepository = userRepository;
    }

    private Employee getEmployee(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        if (user.getEmployee() == null) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Employee account required");
        }

        return user.getEmployee();
    }

    @Transactional
    public LeaveRequest applyLeave(
            String email, LeaveRequest request) {

        if (request.getStartDate() == null ||
                request.getEndDate() == null ||
                request.getLeaveType() == null ||
                request.getLeaveType().isBlank() ||
                request.getReason() == null ||
                request.getReason().isBlank() ||
                request.getReason().length() > 1000 ||
                request.getLeaveType().length() > 255) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid leave details");
        }

        if (request.getEndDate().isBefore(request.getStartDate())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid date range");
        }

        LeaveRequest leave = new LeaveRequest();

        leave.setEmployee(getEmployee(email));
        leave.setLeaveType(request.getLeaveType());
        leave.setStartDate(request.getStartDate());
        leave.setEndDate(request.getEndDate());
        leave.setReason(request.getReason());
        leave.setStatus("PENDING");

        return leaveRepository.save(leave);
    }

    public List<LeaveRequest> getMyLeaves(String email) {

        Employee employee = getEmployee(email);

        return leaveRepository.findByEmployeeId(
                employee.getId());
    }

    public List<LeaveRequest> getAllLeaves() {
        return leaveRepository.findAll();
    }

    @Transactional
    public LeaveRequest updateStatus(Long id, String status) {

        if (!"APPROVED".equals(status) &&
                !"REJECTED".equals(status)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid status");
        }

        LeaveRequest leave = leaveRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Leave request not found"));

        if (!"PENDING".equals(leave.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Leave already reviewed");
        }

        leave.setStatus(status);

        return leaveRepository.save(leave);
    }
}