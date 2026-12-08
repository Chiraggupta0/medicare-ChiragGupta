package com.medicare.api.service;

import com.medicare.api.dto.AuthDtos;
import com.medicare.api.entity.Doctor;
import com.medicare.api.entity.Patient;
import com.medicare.api.entity.Role;
import com.medicare.api.entity.User;
import com.medicare.api.exception.ApiException;
import com.medicare.api.repository.DoctorRepository;
import com.medicare.api.repository.PatientRepository;
import com.medicare.api.repository.UserRepository;
import com.medicare.api.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {
    private final UserRepository userRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final DtoMapper mapper;

    public AuthService(UserRepository userRepository,
                       PatientRepository patientRepository,
                       DoctorRepository doctorRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService,
                       DtoMapper mapper) {
        this.userRepository = userRepository;
        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.mapper = mapper;
    }

    @Transactional
    public AuthDtos.AuthResponse registerPatient(AuthDtos.RegisterRequest req) {
        if (userRepository.existsByEmailIgnoreCase(req.email().trim())) {
            throw new ApiException(HttpStatus.CONFLICT, "Email is already registered");
        }

        User user = new User();
        user.setName(req.name().trim());
        user.setEmail(req.email().trim().toLowerCase());
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setPhone(req.phone().trim());
        user.setRole(Role.PATIENT);
        user.setIsActive(true);
        user = userRepository.save(user);

        Patient patient = new Patient();
        patient.setUser(user);
        patient.setAge(req.age());
        patient.setGender(req.gender());
        patient.setBloodGroup(req.bloodGroup());
        patient.setAddress(req.address());
        patient = patientRepository.save(patient);

        String token = jwtService.generateToken(user);
        return new AuthDtos.AuthResponse(token, mapper.toUserProfile(user, null, patient));
    }

    public AuthDtos.AuthResponse login(AuthDtos.LoginRequest req) {
        User user = userRepository.findByEmailIgnoreCase(req.email().trim())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));

        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }
        if (!Boolean.TRUE.equals(user.getIsActive())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Your account has been deactivated. Contact Admin.");
        }
        if (req.expectedRole() != null && user.getRole() != req.expectedRole()) {
            throw new ApiException(HttpStatus.FORBIDDEN,
                    "This account belongs to role " + user.getRole() + ", not " + req.expectedRole());
        }

        String token = jwtService.generateToken(user);
        return new AuthDtos.AuthResponse(token, buildProfile(user));
    }

    public AuthDtos.UserProfileDto getProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
        return buildProfile(user);
    }

    @Transactional
    public AuthDtos.UserProfileDto updateProfile(Long userId, AuthDtos.UpdateProfileRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));

        user.setName(req.name().trim());
        if (req.phone() != null) {
            user.setPhone(req.phone().trim());
        }
        userRepository.save(user);

        if (user.getRole() == Role.PATIENT) {
            Patient patient = patientRepository.findByUserId(userId)
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Patient profile not found"));
            patient.setAge(req.age());
            patient.setGender(req.gender());
            patient.setBloodGroup(req.bloodGroup());
            patient.setAddress(req.address());
            patient.setAllergies(req.allergies());
            patient.setEmergencyContact(req.emergencyContact());
            patientRepository.save(patient);
        } else if (user.getRole() == Role.DOCTOR) {
            Doctor doctor = doctorRepository.findByUserId(userId)
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Doctor profile not found"));
            if (req.specialization() != null && !req.specialization().isBlank()) {
                doctor.setSpecialization(req.specialization().trim());
            }
            if (req.qualifications() != null && !req.qualifications().isBlank()) {
                doctor.setQualifications(req.qualifications().trim());
            }
            if (req.experienceYears() != null) {
                doctor.setExperienceYears(req.experienceYears());
            }
            if (req.consultationFee() != null) {
                doctor.setConsultationFee(req.consultationFee());
            }
            if (req.bio() != null) {
                doctor.setBio(req.bio());
            }
            if (req.timings() != null && !req.timings().isBlank()) {
                doctor.setTimings(req.timings());
            }
            if (req.isAvailable() != null) {
                doctor.setIsAvailable(req.isAvailable());
            }
            doctorRepository.save(doctor);
        }

        return buildProfile(user);
    }

    @Transactional
    public void changePassword(Long userId, AuthDtos.ChangePasswordRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));

        if (!passwordEncoder.matches(req.currentPassword(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Current password is incorrect");
        }
        user.setPasswordHash(passwordEncoder.encode(req.newPassword()));
        userRepository.save(user);
    }

    private AuthDtos.UserProfileDto buildProfile(User user) {
        Doctor doctor = user.getRole() == Role.DOCTOR ? doctorRepository.findByUserId(user.getId()).orElse(null) : null;
        Patient patient = user.getRole() == Role.PATIENT ? patientRepository.findByUserId(user.getId()).orElse(null) : null;
        return mapper.toUserProfile(user, doctor, patient);
    }
}
