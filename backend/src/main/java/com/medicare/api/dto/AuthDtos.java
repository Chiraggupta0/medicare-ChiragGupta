package com.medicare.api.dto;

import com.medicare.api.entity.Role;
import jakarta.validation.constraints.*;

public class AuthDtos {

    public record RegisterRequest(
            @NotBlank(message = "Name is required")
            @Size(min = 2, max = 120, message = "Name must be between 2 and 120 characters")
            String name,

            @NotBlank(message = "Email is required")
            @Email(message = "Invalid email format")
            String email,

            @NotBlank(message = "Password is required")
            @Size(min = 6, max = 100, message = "Password must be at least 6 characters")
            String password,

            @NotBlank(message = "Phone number is required")
            @Pattern(regexp = "^[6-9]\\d{9}$", message = "Phone must be a valid 10-digit Indian mobile number")
            String phone,

            @Min(value = 0, message = "Age cannot be negative")
            @Max(value = 150, message = "Age must be <= 150")
            Integer age,

            String gender,
            String bloodGroup,
            String address
    ) {}

    public record LoginRequest(
            @NotBlank(message = "Email is required")
            @Email(message = "Invalid email format")
            String email,

            @NotBlank(message = "Password is required")
            String password,

            Role expectedRole
    ) {}

    public record AuthResponse(
            String token,
            UserProfileDto user
    ) {}

    public record UserProfileDto(
            Long id,
            String name,
            String email,
            String phone,
            Role role,
            Boolean isActive,
            Long doctorId,
            Long patientId,
            // Patient details
            Integer age,
            String gender,
            String bloodGroup,
            String address,
            String allergies,
            String emergencyContact,
            // Doctor details
            String specialization,
            String qualifications,
            Integer experienceYears,
            java.math.BigDecimal consultationFee,
            String bio,
            String timings,
            Boolean isAvailable
    ) {}

    public record UpdateProfileRequest(
            @NotBlank(message = "Name is required")
            @Size(min = 2, max = 120)
            String name,

            @Pattern(regexp = "^[6-9]\\d{9}$", message = "Phone must be a valid 10-digit Indian mobile number")
            String phone,

            // Patient fields
            @Min(0) @Max(150) Integer age,
            String gender,
            String bloodGroup,
            String address,
            String allergies,
            String emergencyContact,

            // Doctor fields
            String specialization,
            String qualifications,
            @Min(0) Integer experienceYears,
            @DecimalMin("0.0") java.math.BigDecimal consultationFee,
            String bio,
            String timings,
            Boolean isAvailable
    ) {}

    public record ChangePasswordRequest(
            @NotBlank(message = "Current password is required")
            String currentPassword,

            @NotBlank(message = "New password is required")
            @Size(min = 6, max = 100, message = "New password must be at least 6 characters")
            String newPassword
    ) {}
}
