package com.medicare.api.repository;

import com.medicare.api.entity.Appointment;
import com.medicare.api.entity.AppointmentStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    boolean existsByDoctorIdAndAppointmentDateAndSlotTimeAndStatusNot(
            Long doctorId, LocalDate appointmentDate, LocalTime slotTime, AppointmentStatus status);

    boolean existsByPatientIdAndAppointmentDateAndSlotTimeAndStatus(
            Long patientId, LocalDate appointmentDate, LocalTime slotTime, AppointmentStatus status);

    boolean existsByPatientIdAndAppointmentDateAndSlotTimeAndStatusAndIdNot(
            Long patientId, LocalDate appointmentDate, LocalTime slotTime, AppointmentStatus status, Long id);

    List<Appointment> findByDoctorIdAndAppointmentDateAndStatusNot(
            Long doctorId, LocalDate appointmentDate, AppointmentStatus status);

    List<Appointment> findByDoctorIdAndAppointmentDateOrderBySlotTimeAsc(Long doctorId, LocalDate appointmentDate);

    @Query("SELECT a FROM Appointment a WHERE a.patient.id = :patientId " +
            "AND (:status IS NULL OR a.status = :status) " +
            "AND (:scope = 'ALL' OR (:scope = 'UPCOMING' AND (a.appointmentDate > :today OR (a.appointmentDate = :today AND a.status = 'CONFIRMED'))) " +
            "OR (:scope = 'PAST' AND (a.appointmentDate < :today OR a.status <> 'CONFIRMED'))) " +
            "AND (:q = '' OR LOWER(a.doctor.user.name) LIKE LOWER(CONCAT('%', :q, '%')) OR LOWER(a.doctor.specialization) LIKE LOWER(CONCAT('%', :q, '%')) OR LOWER(COALESCE(a.reason, '')) LIKE LOWER(CONCAT('%', :q, '%'))) " +
            "ORDER BY a.appointmentDate DESC, a.slotTime DESC")
    Page<Appointment> findForPatient(@Param("patientId") Long patientId,
                                     @Param("status") AppointmentStatus status,
                                     @Param("scope") String scope,
                                     @Param("today") LocalDate today,
                                     @Param("q") String q,
                                     Pageable pageable);

    @Query("SELECT a FROM Appointment a WHERE a.doctor.id = :doctorId " +
            "AND (:date IS NULL OR a.appointmentDate = :date) " +
            "AND (:status IS NULL OR a.status = :status) " +
            "AND (:q = '' OR LOWER(a.patient.user.name) LIKE LOWER(CONCAT('%', :q, '%')) OR LOWER(COALESCE(a.reason, '')) LIKE LOWER(CONCAT('%', :q, '%'))) " +
            "ORDER BY a.appointmentDate DESC, a.slotTime ASC")
    Page<Appointment> findForDoctor(@Param("doctorId") Long doctorId,
                                    @Param("date") LocalDate date,
                                    @Param("status") AppointmentStatus status,
                                    @Param("q") String q,
                                    Pageable pageable);

    @Query("SELECT a FROM Appointment a WHERE " +
            "(:date IS NULL OR a.appointmentDate = :date) " +
            "AND (:status IS NULL OR a.status = :status) " +
            "AND (:q = '' OR LOWER(a.patient.user.name) LIKE LOWER(CONCAT('%', :q, '%')) OR LOWER(a.doctor.user.name) LIKE LOWER(CONCAT('%', :q, '%')) OR LOWER(a.doctor.specialization) LIKE LOWER(CONCAT('%', :q, '%'))) " +
            "ORDER BY a.appointmentDate DESC, a.slotTime DESC")
    Page<Appointment> findAllFiltered(@Param("date") LocalDate date,
                                      @Param("status") AppointmentStatus status,
                                      @Param("q") String q,
                                      Pageable pageable);

    long countByAppointmentDate(LocalDate date);
    long countByAppointmentDateAndStatusNot(LocalDate date, AppointmentStatus status);
    long countByPatientIdAndStatusAndAppointmentDateGreaterThanEqual(Long patientId, AppointmentStatus status, LocalDate date);
    List<Appointment> findTop5ByPatientIdAndStatusAndAppointmentDateGreaterThanEqualOrderByAppointmentDateAscSlotTimeAsc(
            Long patientId, AppointmentStatus status, LocalDate date);
    List<Appointment> findTop8ByPatientIdOrderByAppointmentDateDescSlotTimeDesc(Long patientId);
    List<Appointment> findTop8ByOrderByCreatedAtDesc();

    List<Appointment> findByAppointmentDateBetween(LocalDate start, LocalDate end);

    @Query("SELECT COALESCE(SUM(a.doctor.consultationFee), 0) FROM Appointment a WHERE a.status = 'COMPLETED'")
    BigDecimal sumCompletedConsultationRevenue();

    @Query("SELECT COUNT(DISTINCT a.patient.id) FROM Appointment a WHERE a.doctor.id = :doctorId")
    long countDistinctPatientsByDoctor(@Param("doctorId") Long doctorId);
}
