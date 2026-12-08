package com.medicare.api.repository;

import com.medicare.api.entity.Prescription;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface PrescriptionRepository extends JpaRepository<Prescription, Long> {
    Optional<Prescription> findByAppointmentId(Long appointmentId);
    long countByPatientId(Long patientId);

    @Query("SELECT p FROM Prescription p WHERE p.patient.id = :patientId " +
            "AND (:q = '' OR LOWER(p.doctor.user.name) LIKE LOWER(CONCAT('%', :q, '%')) OR LOWER(COALESCE(p.notes, '')) LIKE LOWER(CONCAT('%', :q, '%'))) " +
            "ORDER BY p.createdAt DESC")
    Page<Prescription> findForPatient(@Param("patientId") Long patientId, @Param("q") String q, Pageable pageable);

    @Query("SELECT p FROM Prescription p WHERE p.doctor.id = :doctorId " +
            "AND (:q = '' OR LOWER(p.patient.user.name) LIKE LOWER(CONCAT('%', :q, '%')) OR LOWER(COALESCE(p.notes, '')) LIKE LOWER(CONCAT('%', :q, '%'))) " +
            "ORDER BY p.createdAt DESC")
    Page<Prescription> findForDoctor(@Param("doctorId") Long doctorId, @Param("q") String q, Pageable pageable);

    @Query("SELECT p FROM Prescription p WHERE " +
            "(:q = '' OR LOWER(p.patient.user.name) LIKE LOWER(CONCAT('%', :q, '%')) OR LOWER(p.doctor.user.name) LIKE LOWER(CONCAT('%', :q, '%'))) " +
            "ORDER BY p.createdAt DESC")
    Page<Prescription> findAllFiltered(@Param("q") String q, Pageable pageable);
}
