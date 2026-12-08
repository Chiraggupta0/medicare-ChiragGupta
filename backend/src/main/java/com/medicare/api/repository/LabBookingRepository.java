package com.medicare.api.repository;

import com.medicare.api.entity.LabBooking;
import com.medicare.api.entity.LabBookingStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface LabBookingRepository extends JpaRepository<LabBooking, Long> {
    @Query("SELECT b FROM LabBooking b WHERE b.patient.id = :patientId " +
            "AND (:status IS NULL OR b.status = :status) " +
            "AND (:q = '' OR LOWER(b.labTest.name) LIKE LOWER(CONCAT('%', :q, '%'))) " +
            "ORDER BY b.bookingDate DESC, b.id DESC")
    Page<LabBooking> findForPatient(@Param("patientId") Long patientId,
                                    @Param("status") LabBookingStatus status,
                                    @Param("q") String q,
                                    Pageable pageable);

    @Query("SELECT b FROM LabBooking b WHERE " +
            "(:status IS NULL OR b.status = :status) " +
            "AND (:q = '' OR LOWER(b.patient.user.name) LIKE LOWER(CONCAT('%', :q, '%')) OR LOWER(b.labTest.name) LIKE LOWER(CONCAT('%', :q, '%'))) " +
            "ORDER BY b.bookingDate DESC, b.id DESC")
    Page<LabBooking> findAllFiltered(@Param("status") LabBookingStatus status,
                                     @Param("q") String q,
                                     Pageable pageable);

    long countByPatientIdAndStatus(Long patientId, LabBookingStatus status);
}
