package com.workforce.management.repository;

import com.workforce.management.entity.Holiday;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface HolidayRepository
        extends JpaRepository<Holiday, Long> {

    List<Holiday> findAllByOrderByDateAsc();

    boolean existsByDate(LocalDate date);

    boolean existsByDateAndIdNot(LocalDate date, Long id);
}