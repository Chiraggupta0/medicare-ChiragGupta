package com.medicare.api.controller;

import com.medicare.api.dto.PageResponse;
import com.medicare.api.dto.PrescriptionDtos;
import com.medicare.api.security.UserPrincipal;
import com.medicare.api.service.PrescriptionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/prescriptions")
public class PrescriptionController {
    private final PrescriptionService prescriptionService;

    public PrescriptionController(PrescriptionService prescriptionService) {
        this.prescriptionService = prescriptionService;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('DOCTOR', 'ADMIN')")
    public ResponseEntity<PrescriptionDtos.PrescriptionDto> save(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody PrescriptionDtos.SavePrescriptionRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(prescriptionService.savePrescription(principal, req));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('PATIENT', 'DOCTOR', 'PHARMACIST', 'ADMIN')")
    public ResponseEntity<PageResponse<PrescriptionDtos.PrescriptionDto>> list(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(prescriptionService.listPrescriptions(principal, q, page, size));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('PATIENT', 'DOCTOR', 'PHARMACIST', 'ADMIN')")
    public ResponseEntity<PrescriptionDtos.PrescriptionDto> getById(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id) {
        return ResponseEntity.ok(prescriptionService.getById(principal, id));
    }

    @GetMapping("/by-appointment/{appointmentId}")
    @PreAuthorize("hasAnyRole('PATIENT', 'DOCTOR', 'PHARMACIST', 'ADMIN')")
    public ResponseEntity<PrescriptionDtos.PrescriptionDto> getByAppointment(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long appointmentId) {
        return ResponseEntity.ok(prescriptionService.getByAppointmentId(principal, appointmentId));
    }
}
