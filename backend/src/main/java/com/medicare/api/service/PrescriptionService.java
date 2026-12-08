package com.medicare.api.service;

import com.medicare.api.dto.PageResponse;
import com.medicare.api.dto.PrescriptionDtos;
import com.medicare.api.entity.*;
import com.medicare.api.exception.ApiException;
import com.medicare.api.repository.*;
import com.medicare.api.security.UserPrincipal;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PrescriptionService {
    private final PrescriptionRepository prescriptionRepository;
    private final AppointmentRepository appointmentRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final MedicineRepository medicineRepository;
    private final DtoMapper mapper;

    public PrescriptionService(PrescriptionRepository prescriptionRepository,
                               AppointmentRepository appointmentRepository,
                               DoctorRepository doctorRepository,
                               PatientRepository patientRepository,
                               MedicineRepository medicineRepository,
                               DtoMapper mapper) {
        this.prescriptionRepository = prescriptionRepository;
        this.appointmentRepository = appointmentRepository;
        this.doctorRepository = doctorRepository;
        this.patientRepository = patientRepository;
        this.medicineRepository = medicineRepository;
        this.mapper = mapper;
    }

    @Transactional
    public PrescriptionDtos.PrescriptionDto savePrescription(
            UserPrincipal principal, PrescriptionDtos.SavePrescriptionRequest req) {

        Appointment appt = appointmentRepository.findById(req.appointmentId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Appointment not found"));

        // R5: Ownership check
        if (principal.getRole() == Role.DOCTOR) {
            Doctor doc = doctorRepository.findByUserId(principal.getId())
                    .orElseThrow(() -> new ApiException(HttpStatus.FORBIDDEN, "Doctor profile not found"));
            if (!appt.getDoctor().getId().equals(doc.getId())) {
                throw new ApiException(HttpStatus.FORBIDDEN, "Cannot write prescription for another doctor's appointment");
            }
        } else if (principal.getRole() != Role.ADMIN) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only doctors or admins can write prescriptions");
        }

        if (appt.getStatus() == AppointmentStatus.CANCELLED) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot create prescription for a cancelled appointment");
        }

        Prescription rx = prescriptionRepository.findByAppointmentId(appt.getId()).orElseGet(() -> {
            Prescription created = new Prescription();
            created.setAppointment(appt);
            created.setDoctor(appt.getDoctor());
            created.setPatient(appt.getPatient());
            return created;
        });

        rx.setNotes(req.notes());

        // Soft-delete existing active items before adding updated items (edge case: deleting a medicine in Rx)
        for (PrescriptionItem existing : rx.getItems()) {
            existing.setIsDeleted(true);
        }

        for (PrescriptionDtos.PrescriptionItemInput input : req.items()) {
            Medicine med = medicineRepository.findById(input.medicineId())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Medicine not found: " + input.medicineId()));
            PrescriptionItem item = new PrescriptionItem();
            item.setPrescription(rx);
            item.setMedicine(med);
            item.setDose(input.dose().trim());
            item.setFrequency(input.frequency().trim());
            item.setDuration(input.duration().trim());
            item.setQuantity(input.quantity());
            item.setIsDeleted(false);
            rx.getItems().add(item);
        }

        rx = prescriptionRepository.save(rx);
        return mapper.toPrescriptionDto(rx);
    }

    public PageResponse<PrescriptionDtos.PrescriptionDto> listPrescriptions(
            UserPrincipal principal, String q, int page, int size) {
        String search = q == null ? "" : q.trim();
        PageRequest pageable = PageRequest.of(page, size);

        if (principal.getRole() == Role.PATIENT) {
            Patient patient = patientRepository.findByUserId(principal.getId())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Patient profile not found"));
            Page<Prescription> p = prescriptionRepository.findForPatient(patient.getId(), search, pageable);
            return PageResponse.from(p, mapper::toPrescriptionDto);
        }
        if (principal.getRole() == Role.DOCTOR) {
            Doctor doc = doctorRepository.findByUserId(principal.getId())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Doctor profile not found"));
            Page<Prescription> p = prescriptionRepository.findForDoctor(doc.getId(), search, pageable);
            return PageResponse.from(p, mapper::toPrescriptionDto);
        }
        Page<Prescription> p = prescriptionRepository.findAllFiltered(search, pageable);
        return PageResponse.from(p, mapper::toPrescriptionDto);
    }

    public PrescriptionDtos.PrescriptionDto getById(UserPrincipal principal, Long id) {
        Prescription rx = prescriptionRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Prescription not found"));
        enforceReadScope(principal, rx);
        return mapper.toPrescriptionDto(rx);
    }

    public PrescriptionDtos.PrescriptionDto getByAppointmentId(UserPrincipal principal, Long appointmentId) {
        Prescription rx = prescriptionRepository.findByAppointmentId(appointmentId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "No prescription found for this appointment"));
        enforceReadScope(principal, rx);
        return mapper.toPrescriptionDto(rx);
    }

    private void enforceReadScope(UserPrincipal principal, Prescription rx) {
        if (principal.getRole() == Role.PATIENT) {
            Patient patient = patientRepository.findByUserId(principal.getId())
                    .orElseThrow(() -> new ApiException(HttpStatus.FORBIDDEN, "Patient profile not found"));
            if (!rx.getPatient().getId().equals(patient.getId())) {
                throw new ApiException(HttpStatus.FORBIDDEN, "Cannot view another patient's prescription");
            }
        } else if (principal.getRole() == Role.DOCTOR) {
            Doctor doc = doctorRepository.findByUserId(principal.getId())
                    .orElseThrow(() -> new ApiException(HttpStatus.FORBIDDEN, "Doctor profile not found"));
            if (!rx.getDoctor().getId().equals(doc.getId())) {
                throw new ApiException(HttpStatus.FORBIDDEN, "Cannot view another doctor's prescription");
            }
        }
    }
}
