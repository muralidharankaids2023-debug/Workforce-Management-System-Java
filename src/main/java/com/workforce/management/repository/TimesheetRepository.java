package com.workforce.management.repository;

import com.workforce.management.entity.Timesheet;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TimesheetRepository
        extends JpaRepository<Timesheet, Long> {

    List<Timesheet> findByEmployeeId(Long employeeId);

    Optional<Timesheet> findByIdAndEmployeeId(
            Long id, Long employeeId);

    boolean existsByEmployeeIdAndStatus(
            Long employeeId, String status);
}