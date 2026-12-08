package com.medicare.api.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class DoctorDtos {

    public record TimingsConfig(
            List<String> workingDays,
            List<String> weeklyOff,
            String startTime,
            String endTime,
            int slotMinutes
    ) {}

    public record SlotDto(
            String time,
            String label,
            boolean booked,
            boolean past,
            boolean available
    ) {}

    public record SlotsResponse(
            Long doctorId,
            String doctorName,
            LocalDate date,
            boolean weeklyOff,
            String message,
            List<SlotDto> slots
    ) {}

    public record ReviewDto(
            Long id,
            String patientName,
            Integer rating,
            String comment,
            LocalDateTime createdAt
    ) {}

    public record DoctorSummaryDto(
            Long id,
            Long userId,
            String name,
            String email,
            String phone,
            String specialization,
            String qualifications,
            Integer experienceYears,
            BigDecimal consultationFee,
            BigDecimal rating,
            String bio,
            TimingsConfig timings,
            Boolean isAvailable,
            Boolean isActive,
            String nextAvailableSlot
    ) {}

    public record DoctorDetailDto(
            Long id,
            Long userId,
            String name,
            String email,
            String phone,
            String specialization,
            String qualifications,
            Integer experienceYears,
            BigDecimal consultationFee,
            BigDecimal rating,
            String bio,
            TimingsConfig timings,
            Boolean isAvailable,
            String nextAvailableSlot,
            List<ReviewDto> reviews
    ) {}

    public record CreateReviewRequest(
            @NotNull(message = "Appointment ID is required")
            Long appointmentId,

            @NotNull(message = "Rating is required")
            @Min(value = 1, message = "Rating must be between 1 and 5")
            @Max(value = 5, message = "Rating must be between 1 and 5")
            Integer rating,

            @Size(max = 1000)
            String comment
    ) {}
}
