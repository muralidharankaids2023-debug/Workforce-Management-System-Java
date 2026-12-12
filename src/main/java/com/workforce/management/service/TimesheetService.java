package com.workforce.management.service;

import com.workforce.management.entity.Employee;
import com.workforce.management.entity.User;
import com.workforce.management.entity.Timesheet;
import com.workforce.management.repository.TimesheetRepository;
import com.workforce.management.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.Duration;
import java.util.List;

@Service
public class TimesheetService {

    private final TimesheetRepository timesheetRepository;
    private final UserRepository userRepository;

    public TimesheetService(
            TimesheetRepository timesheetRepository,
            UserRepository userRepository) {

        this.timesheetRepository = timesheetRepository;
        this.userRepository = userRepository;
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
    public Timesheet startWork(String email, String task) {

        Employee employee = getEmployee(email);

        if (task == null || task.isBlank() ||
                task.length() > 1000) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid task details");
        }

        if (timesheetRepository.existsByEmployeeIdAndStatus(
                employee.getId(), "IN_PROGRESS")) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Complete your existing task first");
        }

        Timesheet timesheet = new Timesheet();

        timesheet.setEmployee(employee);
        timesheet.setTask(task);
        timesheet.setStartTime(LocalDateTime.now());
        timesheet.setStatus("IN_PROGRESS");

        return timesheetRepository.save(timesheet);
    }

    @Transactional
    public Timesheet completeWork(String email, Long id) {

        Employee employee = getEmployee(email);

        Timesheet timesheet = timesheetRepository
                .findByIdAndEmployeeId(id, employee.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Timesheet not found"));

        if (!"IN_PROGRESS".equals(timesheet.getStatus())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Task already completed");
        }

        LocalDateTime endTime = LocalDateTime.now();

        double hours = Duration.between(
                timesheet.getStartTime(),
                endTime).toSeconds() / 3600.0;

        timesheet.setEndTime(endTime);
        timesheet.setTotalHours(hours);
        timesheet.setStatus("COMPLETED");

        return timesheetRepository.save(timesheet);
    }

    public List<Timesheet> getMyTimesheets(String email) {

        Employee employee = getEmployee(email);

        return timesheetRepository.findByEmployeeId(
                employee.getId());
    }

    public List<Timesheet> getAllTimesheets() {

        return timesheetRepository.findAll();
    }
}