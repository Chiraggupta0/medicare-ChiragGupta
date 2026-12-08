package com.medicare.api.dto;

import com.medicare.api.entity.AppointmentStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

public class AppointmentDtos {

    public record BookAppointmentRequest(
            @NotNull(message = "Doctor ID is required")
            Long doctorId,

            @NotNull(message = "Appointment date is required")
            LocalDate appointmentDate,

            @NotNull(message = "Slot time is required")
            LocalTime slotTime,

            @NotBlank(message = "Reason or symptoms are required")
            String reason,

            Long patientId // Optional: used only by ADMIN when booking for a patient
    ) {}

    public record RescheduleRequest(
            @NotNull(message = "New appointment date is required")
            LocalDate appointmentDate,

            @NotNull(message = "New slot time is required")
            LocalTime slotTime
    ) {}

    public record UpdateStatusRequest(
            @NotNull(message = "Status is required")
            AppointmentStatus status
    ) {}

    public record AppointmentDto(
            Long id,
            Long patientId,
            String patientName,
            String patientPhone,
            Integer patientAge,
            String patientGender,
            String patientBloodGroup,
            Long doctorId,
            String doctorName,
            String doctorSpecialization,
            String doctorQualifications,
            BigDecimal consultationFee,
            LocalDate appointmentDate,
            LocalTime slotTime,
            String reason,
            AppointmentStatus status,
            boolean hasPrescription,
            Long prescriptionId,
            boolean hasReview,
            LocalDateTime createdAt
    ) {}
}
