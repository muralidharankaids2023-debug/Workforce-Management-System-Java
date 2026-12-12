package com.workforce.management.controller;

import com.workforce.management.entity.Timesheet;
import com.workforce.management.service.TimesheetService;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;

import java.util.List;

@RestController
public class TimesheetController {

    private final TimesheetService timesheetService;

    public TimesheetController(
            TimesheetService timesheetService) {

        this.timesheetService = timesheetService;
    }

    @PostMapping("/employee/timesheets/start")
    @ResponseStatus(HttpStatus.CREATED)
    public Timesheet startWork(
            @RequestBody Timesheet request,
            Authentication authentication) {

        return timesheetService.startWork(
                authentication.getName(),
                request.getTask());
    }

    @PutMapping("/employee/timesheets/{id}/complete")
    public Timesheet completeWork(
            @PathVariable Long id,
            Authentication authentication) {

        return timesheetService.completeWork(
                authentication.getName(), id);
    }

    @GetMapping("/employee/timesheets")
    public List<Timesheet> getMyTimesheets(
            Authentication authentication) {

        return timesheetService.getMyTimesheets(
                authentication.getName());
    }

    @GetMapping("/admin/timesheets")
    public List<Timesheet> getAllTimesheets() {

        return timesheetService.getAllTimesheets();
    }
}