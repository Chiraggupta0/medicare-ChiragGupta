package com.medicare.api.repository;

import com.medicare.api.entity.Patient;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface PatientRepository extends JpaRepository<Patient, Long> {
    Optional<Patient> findByUserId(Long userId);

    @Query("SELECT p FROM Patient p WHERE (:q = '' OR LOWER(p.user.name) LIKE LOWER(CONCAT('%', :q, '%')) OR LOWER(p.user.email) LIKE LOWER(CONCAT('%', :q, '%')) OR LOWER(COALESCE(p.user.phone, '')) LIKE LOWER(CONCAT('%', :q, '%')))")
    Page<Patient> searchAll(@Param("q") String q, Pageable pageable);

    List<Patient> findTop5ByOrderByIdDesc();
}
