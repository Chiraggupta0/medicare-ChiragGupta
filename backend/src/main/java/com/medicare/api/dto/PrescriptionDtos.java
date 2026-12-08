package com.medicare.api.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

public class PrescriptionDtos {

    public record PrescriptionItemInput(
            @NotNull(message = "Medicine ID is required")
            Long medicineId,

            @NotBlank(message = "Dose is required")
            String dose,

            @NotBlank(message = "Frequency is required")
            String frequency,

            @NotBlank(message = "Duration is required")
            String duration,

            @NotNull(message = "Quantity is required")
            @Min(value = 1, message = "Quantity must be at least 1")
            Integer quantity
    ) {}

    public record SavePrescriptionRequest(
            @NotNull(message = "Appointment ID is required")
            Long appointmentId,

            String notes,

            @NotEmpty(message = "At least one medicine item is required")
            @Valid
            List<PrescriptionItemInput> items
    ) {}

    public record PrescriptionItemDto(
            Long id,
            Long medicineId,
            String medicineName,
            String medicineCategory,
            BigDecimal unitPrice,
            Integer availableStock,
            LocalDate expiryDate,
            String dose,
            String frequency,
            String duration,
            Integer quantity
    ) {}

    public record PrescriptionDto(
            Long id,
            Long appointmentId,
            LocalDate appointmentDate,
            LocalTime slotTime,
            Long doctorId,
            String doctorName,
            String doctorQualifications,
            String doctorSpecialization,
            Long patientId,
            String patientName,
            Integer patientAge,
            String patientGender,
            String notes,
            LocalDateTime createdAt,
            List<PrescriptionItemDto> items
    ) {}
}
