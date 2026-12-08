package com.medicare.api.repository;

import com.medicare.api.entity.Doctor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface DoctorRepository extends JpaRepository<Doctor, Long>, JpaSpecificationExecutor<Doctor> {
    Optional<Doctor> findByUserId(Long userId);
    long countByIsAvailableTrue();

    @Query("SELECT DISTINCT d.specialization FROM Doctor d WHERE d.isAvailable = true AND d.user.isActive = true ORDER BY d.specialization")
    List<String> findActiveSpecializations();

    @Query("SELECT d FROM Doctor d WHERE (:q = '' OR LOWER(d.user.name) LIKE LOWER(CONCAT('%', :q, '%')) OR LOWER(d.specialization) LIKE LOWER(CONCAT('%', :q, '%')) OR LOWER(d.user.email) LIKE LOWER(CONCAT('%', :q, '%')))")
    Page<Doctor> searchAllForAdmin(@Param("q") String q, Pageable pageable);
}
