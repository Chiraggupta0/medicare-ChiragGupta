package com.medicare.api.dto;

import com.medicare.api.entity.LabBookingStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class LabDtos {

    public record LabTestRequest(
            @NotBlank(message = "Test name is required")
            String name,
            String description,
            @NotNull @DecimalMin("0.0") BigDecimal price,
            @NotNull @Min(1) Integer turnaroundHours
    ) {}

    public record LabTestDto(
            Long id,
            String name,
            String description,
            BigDecimal price,
            Integer turnaroundHours
    ) {}

    public record BookLabTestRequest(
            @NotNull(message = "Lab test ID is required")
            Long labTestId,
            LocalDate bookingDate,
            Long patientId,      // Required when doctor/admin orders for a patient
            Long appointmentId   // Optional link to visit
    ) {}

    public record UpdateLabBookingRequest(
            @NotNull(message = "Status is required")
            LabBookingStatus status,
            String reportUrl,
            String reportSummary
    ) {}

    public record LabBookingDto(
            Long id,
            Long patientId,
            String patientName,
            Long labTestId,
            String labTestName,
            BigDecimal price,
            Integer turnaroundHours,
            Long doctorId,
            String doctorName,
            Long appointmentId,
            LocalDate bookingDate,
            LabBookingStatus status,
            String reportUrl,
            String reportSummary,
            LocalDateTime createdAt
    ) {}
}
