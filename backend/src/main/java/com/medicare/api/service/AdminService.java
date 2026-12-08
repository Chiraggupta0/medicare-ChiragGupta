package com.medicare.api.service;

import com.medicare.api.dto.AdminDtos;
import com.medicare.api.dto.DoctorDtos;
import com.medicare.api.dto.PageResponse;
import com.medicare.api.entity.Doctor;
import com.medicare.api.entity.Patient;
import com.medicare.api.entity.Role;
import com.medicare.api.entity.User;
import com.medicare.api.exception.ApiException;
import com.medicare.api.repository.DoctorRepository;
import com.medicare.api.repository.PatientRepository;
import com.medicare.api.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
public class AdminService {
    private static final String DEFAULT_TIMINGS =
            "{\"workingDays\":[\"MON\",\"TUE\",\"WED\",\"THU\",\"FRI\",\"SAT\"],\"weeklyOff\":[\"SUN\"],\"startTime\":\"09:00\",\"endTime\":\"17:00\",\"slotMinutes\":30}";

    private final UserRepository userRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final PasswordEncoder passwordEncoder;
    private final DoctorService doctorService;

    public AdminService(UserRepository userRepository,
                        DoctorRepository doctorRepository,
                        PatientRepository patientRepository,
                        PasswordEncoder passwordEncoder,
                        DoctorService doctorService) {
        this.userRepository = userRepository;
        this.doctorRepository = doctorRepository;
        this.patientRepository = patientRepository;
        this.passwordEncoder = passwordEncoder;
        this.doctorService = doctorService;
    }

    public PageResponse<DoctorDtos.DoctorSummaryDto> listAllDoctors(String q, int page, int size) {
        String search = q == null ? "" : q.trim();
        Page<Doctor> p = doctorRepository.searchAllForAdmin(search, PageRequest.of(page, size));
        return PageResponse.from(p, doctorService::toSummary);
    }

    @Transactional
    public DoctorDtos.DoctorSummaryDto createDoctor(AdminDtos.CreateDoctorRequest req) {
        if (userRepository.existsByEmailIgnoreCase(req.email().trim())) {
            throw new ApiException(HttpStatus.CONFLICT, "Email already registered");
        }

        User user = new User();
        user.setName(req.name().trim());
        user.setEmail(req.email().trim().toLowerCase());
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setPhone(req.phone().trim());
        user.setRole(Role.DOCTOR);
        user.setIsActive(true);
        user = userRepository.save(user);

        Doctor doc = new Doctor();
        doc.setUser(user);
        doc.setSpecialization(req.specialization().trim());
        doc.setQualifications(req.qualifications().trim());
        doc.setExperienceYears(req.experienceYears());
        doc.setConsultationFee(req.consultationFee());
        doc.setRating(BigDecimal.valueOf(4.60));
        doc.setBio(req.bio());
        doc.setTimings(req.timings() != null && !req.timings().isBlank() ? req.timings() : DEFAULT_TIMINGS);
        doc.setIsAvailable(true);
        doc = doctorRepository.save(doc);

        return doctorService.toSummary(doc);
    }

    @Transactional
    public DoctorDtos.DoctorSummaryDto updateDoctor(Long doctorId, AdminDtos.UpdateDoctorRequest req) {
        Doctor doc = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Doctor not found"));

        User user = doc.getUser();
        user.setName(req.name().trim());
        if (req.phone() != null) {
            user.setPhone(req.phone().trim());
        }
        if (req.isActive() != null) {
            user.setIsActive(req.isActive());
        }
        userRepository.save(user);

        doc.setSpecialization(req.specialization().trim());
        doc.setQualifications(req.qualifications().trim());
        doc.setExperienceYears(req.experienceYears());
        doc.setConsultationFee(req.consultationFee());
        if (req.bio() != null) {
            doc.setBio(req.bio());
        }
        if (req.timings() != null && !req.timings().isBlank()) {
            doc.setTimings(req.timings());
        }
        if (req.isAvailable() != null) {
            doc.setIsAvailable(req.isAvailable());
        }
        doc = doctorRepository.save(doc);

        return doctorService.toSummary(doc);
    }

    public PageResponse<AdminDtos.PatientAdminDto> listPatients(String q, int page, int size) {
        String search = q == null ? "" : q.trim();
        Page<Patient> p = patientRepository.searchAll(search, PageRequest.of(page, size));
        return PageResponse.from(p, this::toPatientAdminDto);
    }

    @Transactional
    public AdminDtos.PatientAdminDto updatePatientStatus(Long patientId, boolean isActive) {
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Patient not found"));
        User user = patient.getUser();
        user.setIsActive(isActive);
        userRepository.save(user);
        return toPatientAdminDto(patient);
    }

    private AdminDtos.PatientAdminDto toPatientAdminDto(Patient p) {
        User u = p.getUser();
        return new AdminDtos.PatientAdminDto(
                p.getId(),
                u.getId(),
                u.getName(),
                u.getEmail(),
                u.getPhone(),
                p.getAge(),
                p.getGender(),
                p.getBloodGroup(),
                p.getAddress(),
                p.getAllergies(),
                p.getEmergencyContact(),
                u.getIsActive(),
                u.getCreatedAt().toString()
        );
    }
}
