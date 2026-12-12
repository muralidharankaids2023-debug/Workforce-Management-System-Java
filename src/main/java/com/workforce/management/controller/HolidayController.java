package com.workforce.management.controller;

import com.workforce.management.entity.Holiday;
import com.workforce.management.service.HolidayService;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;

import java.util.List;

@RestController
public class HolidayController {

    private final HolidayService holidayService;

    public HolidayController(HolidayService holidayService) {
        this.holidayService = holidayService;
    }

    @PostMapping("/admin/holidays")
    @ResponseStatus(HttpStatus.CREATED)
    public Holiday addHoliday(@RequestBody Holiday holiday) {

        return holidayService.addHoliday(holiday);
    }

    @GetMapping("/admin/holidays")
    public List<Holiday> getAdminHolidays() {

        return holidayService.getAllHolidays();
    }

    @GetMapping("/employee/holidays")
    public List<Holiday> getEmployeeHolidays() {

        return holidayService.getAllHolidays();
    }

    @PutMapping("/admin/holidays/{id}")
    public Holiday updateHoliday(
            @PathVariable Long id,
            @RequestBody Holiday holiday) {

        return holidayService.updateHoliday(id, holiday);
    }

    @DeleteMapping("/admin/holidays/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteHoliday(@PathVariable Long id) {

        holidayService.deleteHoliday(id);
    }
}