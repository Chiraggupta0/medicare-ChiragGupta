package com.medicare.api.service;

import com.medicare.api.dto.AppointmentDtos;
import com.medicare.api.dto.DoctorDtos;
import com.medicare.api.dto.PageResponse;
import com.medicare.api.entity.*;
import com.medicare.api.exception.ApiException;
import com.medicare.api.repository.AppointmentRepository;
import com.medicare.api.repository.DoctorRepository;
import com.medicare.api.repository.PatientRepository;
import com.medicare.api.security.UserPrincipal;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Service
public class AppointmentService {
    private final AppointmentRepository appointmentRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final DoctorService doctorService;
    private final DtoMapper mapper;

    public AppointmentService(AppointmentRepository appointmentRepository,
                              DoctorRepository doctorRepository,
                              PatientRepository patientRepository,
                              DoctorService doctorService,
                              DtoMapper mapper) {
        this.appointmentRepository = appointmentRepository;
        this.doctorRepository = doctorRepository;
        this.patientRepository = patientRepository;
        this.doctorService = doctorService;
        this.mapper = mapper;
    }

    @Transactional
    public AppointmentDtos.AppointmentDto bookAppointment(UserPrincipal principal, AppointmentDtos.BookAppointmentRequest req) {
        Patient patient;
        if (principal.getRole() == Role.PATIENT) {
            patient = patientRepository.findByUserId(principal.getId())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Patient profile not found"));
        } else if (principal.getRole() == Role.ADMIN) {
            if (req.patientId() == null) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "patientId is required when Admin books an appointment");
            }
            patient = patientRepository.findById(req.patientId())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Patient not found"));
        } else {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only patients or admins can book appointments");
        }

        Doctor doctor = doctorRepository.findById(req.doctorId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Doctor not found"));

        // R9: Deactivated doctor cannot be booked
        if (!Boolean.TRUE.equals(doctor.getIsAvailable()) || !Boolean.TRUE.equals(doctor.getUser().getIsActive())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Doctor is currently unavailable for booking");
        }

        // R2: Date & slot validation (no past date/time, no weekly off, must match doctor timings)
        validateDateAndSlot(doctor, req.appointmentDate(), req.slotTime());

        // R3: Patient cannot book if already has an active appointment at the same date & time
        if (appointmentRepository.existsByPatientIdAndAppointmentDateAndSlotTimeAndStatus(
                patient.getId(), req.appointmentDate(), req.slotTime(), AppointmentStatus.CONFIRMED)) {
            throw new ApiException(HttpStatus.CONFLICT, "You already have another confirmed appointment at this date and time");
        }

        // R1: Double-booking prevention (service check + DB partial unique index)
        if (appointmentRepository.existsByDoctorIdAndAppointmentDateAndSlotTimeAndStatusNot(
                doctor.getId(), req.appointmentDate(), req.slotTime(), AppointmentStatus.CANCELLED)) {
            throw new ApiException(HttpStatus.CONFLICT, "Slot already booked");
        }

        Appointment appointment = new Appointment();
        appointment.setPatient(patient);
        appointment.setDoctor(doctor);
        appointment.setAppointmentDate(req.appointmentDate());
        appointment.setSlotTime(req.slotTime());
        appointment.setReason(req.reason().trim());
        appointment.setStatus(AppointmentStatus.CONFIRMED);

        try {
            appointment = appointmentRepository.saveAndFlush(appointment);
        } catch (DataIntegrityViolationException ex) {
            throw new ApiException(HttpStatus.CONFLICT, "Slot already booked");
        }

        return mapper.toAppointmentDto(appointment);
    }

    @Transactional
    public AppointmentDtos.AppointmentDto rescheduleAppointment(
            UserPrincipal principal, Long appointmentId, AppointmentDtos.RescheduleRequest req) {
        Appointment appt = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Appointment not found"));

        verifyPatientOrAdminAccess(principal, appt);

        // R3: Cannot reschedule Completed / No-show / Cancelled
        if (appt.getStatus() != AppointmentStatus.CONFIRMED) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Only CONFIRMED appointments can be rescheduled (current status: " + appt.getStatus() + ")");
        }

        Doctor doctor = appt.getDoctor();
        if (!Boolean.TRUE.equals(doctor.getIsAvailable()) || !Boolean.TRUE.equals(doctor.getUser().getIsActive())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Doctor is currently unavailable");
        }

        validateDateAndSlot(doctor, req.appointmentDate(), req.slotTime());

        if (appointmentRepository.existsByPatientIdAndAppointmentDateAndSlotTimeAndStatusAndIdNot(
                appt.getPatient().getId(), req.appointmentDate(), req.slotTime(), AppointmentStatus.CONFIRMED, appt.getId())) {
            throw new ApiException(HttpStatus.CONFLICT, "You already have another confirmed appointment at this time");
        }

        boolean sameSlot = appt.getAppointmentDate().equals(req.appointmentDate())
                && appt.getSlotTime().equals(req.slotTime());
        if (!sameSlot && appointmentRepository.existsByDoctorIdAndAppointmentDateAndSlotTimeAndStatusNot(
                doctor.getId(), req.appointmentDate(), req.slotTime(), AppointmentStatus.CANCELLED)) {
            throw new ApiException(HttpStatus.CONFLICT, "Slot already booked");
        }

        appt.setAppointmentDate(req.appointmentDate());
        appt.setSlotTime(req.slotTime());
        try {
            appt = appointmentRepository.saveAndFlush(appt);
        } catch (DataIntegrityViolationException ex) {
            throw new ApiException(HttpStatus.CONFLICT, "Slot already booked");
        }
        return mapper.toAppointmentDto(appt);
    }

    @Transactional
    public AppointmentDtos.AppointmentDto cancelAppointment(UserPrincipal principal, Long appointmentId) {
        Appointment appt = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Appointment not found"));

        verifyPatientOrAdminAccess(principal, appt);

        // R3: Cannot cancel a Completed appointment
        if (appt.getStatus() == AppointmentStatus.COMPLETED) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot cancel a completed appointment");
        }
        if (appt.getStatus() == AppointmentStatus.CANCELLED) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Appointment is already cancelled");
        }

        appt.setStatus(AppointmentStatus.CANCELLED);
        appt = appointmentRepository.save(appt);
        return mapper.toAppointmentDto(appt);
    }

    @Transactional
    public AppointmentDtos.AppointmentDto updateStatus(
            UserPrincipal principal, Long appointmentId, AppointmentStatus newStatus) {
        Appointment appt = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Appointment not found"));

        if (principal.getRole() == Role.DOCTOR) {
            Doctor doc = doctorRepository.findByUserId(principal.getId())
                    .orElseThrow(() -> new ApiException(HttpStatus.FORBIDDEN, "Doctor profile not found"));
            if (!appt.getDoctor().getId().equals(doc.getId())) {
                throw new ApiException(HttpStatus.FORBIDDEN, "You can only update your own appointments");
            }
        } else if (principal.getRole() != Role.ADMIN) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Insufficient permissions");
        }

        if (appt.getStatus() == AppointmentStatus.CANCELLED && newStatus == AppointmentStatus.COMPLETED) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cancelled appointment cannot be marked completed");
        }

        appt.setStatus(newStatus);
        appt = appointmentRepository.save(appt);
        return mapper.toAppointmentDto(appt);
    }

    public PageResponse<AppointmentDtos.AppointmentDto> listAppointments(
            UserPrincipal principal,
            String scope,
            AppointmentStatus status,
            LocalDate date,
            String q,
            int page,
            int size) {

        String search = q == null ? "" : q.trim();
        PageRequest pageable = PageRequest.of(page, size);

        if (principal.getRole() == Role.PATIENT) {
            Patient patient = patientRepository.findByUserId(principal.getId())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Patient profile not found"));
            String normalizedScope = scope == null || scope.isBlank() ? "ALL" : scope.toUpperCase();
            Page<Appointment> p = appointmentRepository.findForPatient(
                    patient.getId(), status, normalizedScope, LocalDate.now(), search, pageable);
            return PageResponse.from(p, mapper::toAppointmentDto);
        }

        if (principal.getRole() == Role.DOCTOR) {
            Doctor doctor = doctorRepository.findByUserId(principal.getId())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Doctor profile not found"));
            Page<Appointment> p = appointmentRepository.findForDoctor(
                    doctor.getId(), date, status, search, pageable);
            return PageResponse.from(p, mapper::toAppointmentDto);
        }

        if (principal.getRole() == Role.ADMIN) {
            Page<Appointment> p = appointmentRepository.findAllFiltered(date, status, search, pageable);
            return PageResponse.from(p, mapper::toAppointmentDto);
        }

        throw new ApiException(HttpStatus.FORBIDDEN, "Pharmacists cannot access appointment lists");
    }

    public List<AppointmentDtos.AppointmentDto> getDoctorQueue(UserPrincipal principal, LocalDate date) {
        if (principal.getRole() != Role.DOCTOR) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only doctors have a daily queue");
        }
        Doctor doctor = doctorRepository.findByUserId(principal.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Doctor profile not found"));
        LocalDate target = date != null ? date : LocalDate.now();
        return appointmentRepository.findByDoctorIdAndAppointmentDateOrderBySlotTimeAsc(doctor.getId(), target)
                .stream().map(mapper::toAppointmentDto).toList();
    }

    public AppointmentDtos.AppointmentDto getAppointmentById(UserPrincipal principal, Long id) {
        Appointment appt = appointmentRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Appointment not found"));

        if (principal.getRole() == Role.PATIENT) {
            Patient patient = patientRepository.findByUserId(principal.getId())
                    .orElseThrow(() -> new ApiException(HttpStatus.FORBIDDEN, "Patient profile not found"));
            if (!appt.getPatient().getId().equals(patient.getId())) {
                throw new ApiException(HttpStatus.FORBIDDEN, "Cannot access another patient's appointment");
            }
        } else if (principal.getRole() == Role.DOCTOR) {
            Doctor doc = doctorRepository.findByUserId(principal.getId())
                    .orElseThrow(() -> new ApiException(HttpStatus.FORBIDDEN, "Doctor profile not found"));
            if (!appt.getDoctor().getId().equals(doc.getId())) {
                throw new ApiException(HttpStatus.FORBIDDEN, "Cannot access another doctor's appointment");
            }
        } else if (principal.getRole() != Role.ADMIN) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Access denied");
        }

        return mapper.toAppointmentDto(appt);
    }

    private void verifyPatientOrAdminAccess(UserPrincipal principal, Appointment appt) {
        if (principal.getRole() == Role.ADMIN) return;
        if (principal.getRole() == Role.PATIENT) {
            Patient patient = patientRepository.findByUserId(principal.getId())
                    .orElseThrow(() -> new ApiException(HttpStatus.FORBIDDEN, "Patient profile not found"));
            if (appt.getPatient().getId().equals(patient.getId())) return;
        }
        throw new ApiException(HttpStatus.FORBIDDEN, "You are not allowed to modify this appointment");
    }

    private void validateDateAndSlot(Doctor doctor, LocalDate date, LocalTime slotTime) {
        LocalDate today = LocalDate.now();
        if (date.isBefore(today)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid date/slot: cannot book a past date");
        }
        if (date.equals(today) && !slotTime.isAfter(LocalTime.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid date/slot: cannot book a past time slot");
        }

        DoctorDtos.TimingsConfig cfg = mapper.parseTimings(doctor.getTimings());
        String dayKey = doctorService.toShortDay(date.getDayOfWeek());
        boolean weeklyOff = (cfg.weeklyOff() != null && cfg.weeklyOff().contains(dayKey))
                || (cfg.workingDays() != null && !cfg.workingDays().isEmpty() && !cfg.workingDays().contains(dayKey));
        if (weeklyOff) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid date/slot: doctor is off on " + date.getDayOfWeek());
        }

        List<LocalTime> grid = doctorService.generateSlotGrid(cfg);
        if (!grid.contains(slotTime)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid date/slot: outside doctor's consultation timings");
        }
    }
}
