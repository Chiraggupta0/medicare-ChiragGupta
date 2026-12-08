package com.medicare.api.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.medicare.api.dto.*;
import com.medicare.api.entity.*;
import com.medicare.api.repository.PrescriptionRepository;
import com.medicare.api.repository.ReviewRepository;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Component
public class DtoMapper {
    private final ObjectMapper objectMapper;
    private final PrescriptionRepository prescriptionRepository;
    private final ReviewRepository reviewRepository;

    public DtoMapper(ObjectMapper objectMapper,
                     PrescriptionRepository prescriptionRepository,
                     ReviewRepository reviewRepository) {
        this.objectMapper = objectMapper;
        this.prescriptionRepository = prescriptionRepository;
        this.reviewRepository = reviewRepository;
    }

    public DoctorDtos.TimingsConfig parseTimings(String timingsJson) {
        try {
            if (timingsJson != null && !timingsJson.isBlank()) {
                return objectMapper.readValue(timingsJson, DoctorDtos.TimingsConfig.class);
            }
        } catch (Exception ignored) {
        }
        return new DoctorDtos.TimingsConfig(
                List.of("MON", "TUE", "WED", "THU", "FRI", "SAT"),
                List.of("SUN"),
                "09:00",
                "17:00",
                30
        );
    }

    public AuthDtos.UserProfileDto toUserProfile(User user, Doctor doctor, Patient patient) {
        return new AuthDtos.UserProfileDto(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole(),
                user.getIsActive(),
                doctor != null ? doctor.getId() : null,
                patient != null ? patient.getId() : null,
                patient != null ? patient.getAge() : null,
                patient != null ? patient.getGender() : null,
                patient != null ? patient.getBloodGroup() : null,
                patient != null ? patient.getAddress() : null,
                patient != null ? patient.getAllergies() : null,
                patient != null ? patient.getEmergencyContact() : null,
                doctor != null ? doctor.getSpecialization() : null,
                doctor != null ? doctor.getQualifications() : null,
                doctor != null ? doctor.getExperienceYears() : null,
                doctor != null ? doctor.getConsultationFee() : null,
                doctor != null ? doctor.getBio() : null,
                doctor != null ? doctor.getTimings() : null,
                doctor != null ? doctor.getIsAvailable() : null
        );
    }

    public AppointmentDtos.AppointmentDto toAppointmentDto(Appointment a) {
        var rxOpt = prescriptionRepository.findByAppointmentId(a.getId());
        boolean hasReview = reviewRepository.existsByAppointmentId(a.getId());
        return new AppointmentDtos.AppointmentDto(
                a.getId(),
                a.getPatient().getId(),
                a.getPatient().getUser().getName(),
                a.getPatient().getUser().getPhone(),
                a.getPatient().getAge(),
                a.getPatient().getGender(),
                a.getPatient().getBloodGroup(),
                a.getDoctor().getId(),
                a.getDoctor().getUser().getName(),
                a.getDoctor().getSpecialization(),
                a.getDoctor().getQualifications(),
                a.getDoctor().getConsultationFee(),
                a.getAppointmentDate(),
                a.getSlotTime(),
                a.getReason(),
                a.getStatus(),
                rxOpt.isPresent(),
                rxOpt.map(Prescription::getId).orElse(null),
                hasReview,
                a.getCreatedAt()
        );
    }

    public PrescriptionDtos.PrescriptionDto toPrescriptionDto(Prescription p) {
        List<PrescriptionDtos.PrescriptionItemDto> items = p.getItems().stream()
                .filter(i -> !Boolean.TRUE.equals(i.getIsDeleted()))
                .map(i -> new PrescriptionDtos.PrescriptionItemDto(
                        i.getId(),
                        i.getMedicine().getId(),
                        i.getMedicine().getName(),
                        i.getMedicine().getCategory(),
                        i.getMedicine().getPrice(),
                        i.getMedicine().getStock(),
                        i.getMedicine().getExpiryDate(),
                        i.getDose(),
                        i.getFrequency(),
                        i.getDuration(),
                        i.getQuantity()
                )).toList();

        return new PrescriptionDtos.PrescriptionDto(
                p.getId(),
                p.getAppointment().getId(),
                p.getAppointment().getAppointmentDate(),
                p.getAppointment().getSlotTime(),
                p.getDoctor().getId(),
                p.getDoctor().getUser().getName(),
                p.getDoctor().getQualifications(),
                p.getDoctor().getSpecialization(),
                p.getPatient().getId(),
                p.getPatient().getUser().getName(),
                p.getPatient().getAge(),
                p.getPatient().getGender(),
                p.getNotes(),
                p.getCreatedAt(),
                items
        );
    }

    public PharmacyDtos.MedicineDto toMedicineDto(Medicine m) {
        boolean expired = m.getExpiryDate().isBefore(LocalDate.now());
        boolean outOfStock = m.getStock() <= 0;
        boolean lowStock = m.getStock() > 0 && m.getStock() < 10;
        return new PharmacyDtos.MedicineDto(
                m.getId(),
                m.getName(),
                m.getCategory(),
                m.getDescription(),
                m.getPrice(),
                m.getStock(),
                m.getExpiryDate(),
                m.getIsActive(),
                lowStock,
                outOfStock,
                expired
        );
    }

    public PharmacyDtos.OrderDto toOrderDto(PharmacyOrder o) {
        List<PharmacyDtos.OrderItemDto> items = o.getItems().stream()
                .map(i -> new PharmacyDtos.OrderItemDto(
                        i.getId(),
                        i.getMedicine().getId(),
                        i.getMedicine().getName(),
                        i.getQty(),
                        i.getPrice(),
                        i.getPrice().multiply(BigDecimal.valueOf(i.getQty()))
                )).toList();
        return new PharmacyDtos.OrderDto(
                o.getId(),
                o.getPatient().getId(),
                o.getPatient().getUser().getName(),
                o.getPatient().getUser().getPhone(),
                o.getPrescription() != null ? o.getPrescription().getId() : null,
                o.getTotalAmount(),
                o.getStatus(),
                o.getCreatedAt(),
                items
        );
    }

    public LabDtos.LabTestDto toLabTestDto(LabTest t) {
        return new LabDtos.LabTestDto(t.getId(), t.getName(), t.getDescription(), t.getPrice(), t.getTurnaroundHours());
    }

    public LabDtos.LabBookingDto toLabBookingDto(LabBooking b) {
        return new LabDtos.LabBookingDto(
                b.getId(),
                b.getPatient().getId(),
                b.getPatient().getUser().getName(),
                b.getLabTest().getId(),
                b.getLabTest().getName(),
                b.getLabTest().getPrice(),
                b.getLabTest().getTurnaroundHours(),
                b.getDoctor() != null ? b.getDoctor().getId() : null,
                b.getDoctor() != null ? b.getDoctor().getUser().getName() : null,
                b.getAppointment() != null ? b.getAppointment().getId() : null,
                b.getBookingDate(),
                b.getStatus(),
                b.getReportUrl(),
                b.getReportSummary(),
                b.getCreatedAt()
        );
    }
}
