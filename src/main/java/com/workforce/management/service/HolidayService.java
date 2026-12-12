package com.workforce.management.service;

import com.workforce.management.entity.Holiday;
import com.workforce.management.repository.HolidayRepository;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class HolidayService {

    private final HolidayRepository holidayRepository;

    public HolidayService(HolidayRepository holidayRepository) {
        this.holidayRepository = holidayRepository;
    }

    private void validate(Holiday holiday) {

        if (holiday.getName() == null ||
                holiday.getName().isBlank() ||
                holiday.getName().length() > 255 ||
                holiday.getDate() == null ||
                (holiday.getDescription() != null &&
                        holiday.getDescription().length() > 255)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid holiday details");
        }
    }

    public Holiday addHoliday(Holiday holiday) {

        validate(holiday);

        if (holidayRepository.existsByDate(holiday.getDate())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Holiday already exists on this date");
        }

        holiday.setId(null);

        return holidayRepository.save(holiday);
    }

    public List<Holiday> getAllHolidays() {
        return holidayRepository.findAllByOrderByDateAsc();
    }

    public Holiday getHolidayById(Long id) {

        return holidayRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Holiday not found"));
    }

    public Holiday updateHoliday(Long id, Holiday holiday) {

        validate(holiday);

        Holiday existing = getHolidayById(id);

        if (holidayRepository.existsByDateAndIdNot(
                holiday.getDate(), id)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Holiday already exists on this date");
        }

        existing.setName(holiday.getName());
        existing.setDate(holiday.getDate());
        existing.setDescription(holiday.getDescription());

        return holidayRepository.save(existing);
    }

    public void deleteHoliday(Long id) {

        Holiday holiday = getHolidayById(id);

        holidayRepository.delete(holiday);
    }
}