package com.medicare.api.service;

import com.medicare.api.dto.LabDtos;
import com.medicare.api.dto.PageResponse;
import com.medicare.api.entity.*;
import com.medicare.api.exception.ApiException;
import com.medicare.api.repository.*;
import com.medicare.api.security.UserPrincipal;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Service
public class LabService {
    private final LabTestRepository labTestRepository;
    private final LabBookingRepository labBookingRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final AppointmentRepository appointmentRepository;
    private final DtoMapper mapper;

    public LabService(LabTestRepository labTestRepository,
                      LabBookingRepository labBookingRepository,
                      PatientRepository patientRepository,
                      DoctorRepository doctorRepository,
                      AppointmentRepository appointmentRepository,
                      DtoMapper mapper) {
        this.labTestRepository = labTestRepository;
        this.labBookingRepository = labBookingRepository;
        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;
        this.appointmentRepository = appointmentRepository;
        this.mapper = mapper;
    }

    public PageResponse<LabDtos.LabTestDto> listTests(String q, int page, int size) {
        String search = q == null ? "" : q.trim();
        Page<LabTest> p = labTestRepository.search(search, PageRequest.of(page, size));
        return PageResponse.from(p, mapper::toLabTestDto);
    }

    @Transactional
    public LabDtos.LabTestDto createTest(LabDtos.LabTestRequest req) {
        LabTest test = new LabTest();
        test.setName(req.name().trim());
        test.setDescription(req.description());
        test.setPrice(req.price());
        test.setTurnaroundHours(req.turnaroundHours());
        test = labTestRepository.save(test);
        return mapper.toLabTestDto(test);
    }

    @Transactional
    public LabDtos.LabBookingDto bookTest(UserPrincipal principal, LabDtos.BookLabTestRequest req) {
        LabTest test = labTestRepository.findById(req.labTestId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Lab test not found"));

        LocalDate date = req.bookingDate() != null ? req.bookingDate() : LocalDate.now();
        if (date.isBefore(LocalDate.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Booking date cannot be in the past");
        }

        Patient patient;
        Doctor doctor = null;
        Appointment appointment = null;

        if (principal.getRole() == Role.PATIENT) {
            patient = patientRepository.findByUserId(principal.getId())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Patient profile not found"));
        } else if (principal.getRole() == Role.DOCTOR) {
            doctor = doctorRepository.findByUserId(principal.getId())
                    .orElseThrow(() -> new ApiException(HttpStatus.FORBIDDEN, "Doctor profile not found"));
            if (req.patientId() == null) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "patientId is required when doctor orders a lab test");
            }
            patient = patientRepository.findById(req.patientId())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Patient not found"));
        } else if (principal.getRole() == Role.ADMIN) {
            if (req.patientId() == null) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "patientId is required");
            }
            patient = patientRepository.findById(req.patientId())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Patient not found"));
        } else {
            throw new ApiException(HttpStatus.FORBIDDEN, "Pharmacists cannot book lab tests");
        }

        if (req.appointmentId() != null) {
            appointment = appointmentRepository.findById(req.appointmentId())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Appointment not found"));
            if (!appointment.getPatient().getId().equals(patient.getId())) {
                throw new ApiException(HttpStatus.FORBIDDEN, "Appointment does not belong to this patient");
            }
            if (doctor != null && !appointment.getDoctor().getId().equals(doctor.getId())) {
                throw new ApiException(HttpStatus.FORBIDDEN, "Appointment does not belong to this doctor");
            }
        }

        LabBooking booking = new LabBooking();
        booking.setPatient(patient);
        booking.setLabTest(test);
        booking.setDoctor(doctor);
        booking.setAppointment(appointment);
        booking.setBookingDate(date);
        booking.setStatus(LabBookingStatus.BOOKED);
        booking = labBookingRepository.save(booking);
        return mapper.toLabBookingDto(booking);
    }

    public PageResponse<LabDtos.LabBookingDto> listBookings(
            UserPrincipal principal, LabBookingStatus status, String q, int page, int size) {
        String search = q == null ? "" : q.trim();
        PageRequest pageable = PageRequest.of(page, size);

        if (principal.getRole() == Role.PATIENT) {
            Patient patient = patientRepository.findByUserId(principal.getId())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Patient profile not found"));
            Page<LabBooking> p = labBookingRepository.findForPatient(patient.getId(), status, search, pageable);
            return PageResponse.from(p, mapper::toLabBookingDto);
        }
        if (principal.getRole() == Role.ADMIN || principal.getRole() == Role.PHARMACIST) {
            Page<LabBooking> p = labBookingRepository.findAllFiltered(status, search, pageable);
            return PageResponse.from(p, mapper::toLabBookingDto);
        }
        throw new ApiException(HttpStatus.FORBIDDEN, "Insufficient permissions to list lab bookings");
    }

    @Transactional
    public LabDtos.LabBookingDto updateBookingStatus(Long bookingId, LabDtos.UpdateLabBookingRequest req) {
        LabBooking booking = labBookingRepository.findById(bookingId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Lab booking not found"));
        booking.setStatus(req.status());
        if (req.reportSummary() != null) {
            booking.setReportSummary(req.reportSummary());
        }
        if (req.reportUrl() != null) {
            booking.setReportUrl(req.reportUrl());
        } else if (req.status() == LabBookingStatus.REPORT_READY && booking.getReportUrl() == null) {
            booking.setReportUrl("/api/lab-bookings/" + booking.getId() + "/report");
        }
        booking = labBookingRepository.save(booking);
        return mapper.toLabBookingDto(booking);
    }

    public LabDtos.LabBookingDto getBookingForReport(UserPrincipal principal, Long bookingId) {
        LabBooking booking = labBookingRepository.findById(bookingId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Lab booking not found"));
        if (principal.getRole() == Role.PATIENT) {
            Patient patient = patientRepository.findByUserId(principal.getId())
                    .orElseThrow(() -> new ApiException(HttpStatus.FORBIDDEN, "Patient profile not found"));
            if (!booking.getPatient().getId().equals(patient.getId())) {
                throw new ApiException(HttpStatus.FORBIDDEN, "Cannot access another patient's lab report");
            }
        }
        return mapper.toLabBookingDto(booking);
    }
}
