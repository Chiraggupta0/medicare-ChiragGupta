package com.medicare.api.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public class AdminDtos {

    public record CreateDoctorRequest(
            @NotBlank(message = "Name is required") String name,
            @NotBlank(message = "Email is required") @Email(message = "Invalid email") String email,
            @NotBlank(message = "Password is required") @Size(min = 6) String password,
            @NotBlank(message = "Phone is required") @Pattern(regexp = "^[6-9]\\d{9}$", message = "Phone must be 10 digits") String phone,
            @NotBlank(message = "Specialization is required") String specialization,
            @NotBlank(message = "Qualifications are required") String qualifications,
            @NotNull @Min(0) Integer experienceYears,
            @NotNull @DecimalMin("0.0") BigDecimal consultationFee,
            String bio,
            String timings
    ) {}

    public record UpdateDoctorRequest(
            @NotBlank(message = "Name is required") String name,
            @Pattern(regexp = "^[6-9]\\d{9}$", message = "Phone must be 10 digits") String phone,
            @NotBlank(message = "Specialization is required") String specialization,
            @NotBlank(message = "Qualifications are required") String qualifications,
            @NotNull @Min(0) Integer experienceYears,
            @NotNull @DecimalMin("0.0") BigDecimal consultationFee,
            String bio,
            String timings,
            Boolean isAvailable,
            Boolean isActive
    ) {}

    public record PatientAdminDto(
            Long id,
            Long userId,
            String name,
            String email,
            String phone,
            Integer age,
            String gender,
            String bloodGroup,
            String address,
            String allergies,
            String emergencyContact,
            Boolean isActive,
            String createdAt
    ) {}

    public record UpdatePatientStatusRequest(
            @NotNull Boolean isActive
    ) {}
}
