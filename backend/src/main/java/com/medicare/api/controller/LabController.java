package com.medicare.api.controller;

import com.medicare.api.dto.LabDtos;
import com.medicare.api.dto.PageResponse;
import com.medicare.api.entity.LabBookingStatus;
import com.medicare.api.security.UserPrincipal;
import com.medicare.api.service.LabService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class LabController {
    private final LabService labService;

    public LabController(LabService labService) {
        this.labService = labService;
    }

    @GetMapping("/lab-tests")
    @PreAuthorize("hasAnyRole('PATIENT', 'DOCTOR', 'PHARMACIST', 'ADMIN')")
    public ResponseEntity<PageResponse<LabDtos.LabTestDto>> listTests(
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(labService.listTests(q, page, size));
    }

    @PostMapping("/lab-tests")
    @PreAuthorize("hasAnyRole('ADMIN', 'PHARMACIST')")
    public ResponseEntity<LabDtos.LabTestDto> createTest(@Valid @RequestBody LabDtos.LabTestRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(labService.createTest(req));
    }

    @PostMapping("/lab-bookings")
    @PreAuthorize("hasAnyRole('PATIENT', 'DOCTOR', 'ADMIN')")
    public ResponseEntity<LabDtos.LabBookingDto> bookTest(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody LabDtos.BookLabTestRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(labService.bookTest(principal, req));
    }

    @GetMapping("/lab-bookings")
    @PreAuthorize("hasAnyRole('PATIENT', 'PHARMACIST', 'ADMIN')")
    public ResponseEntity<PageResponse<LabDtos.LabBookingDto>> listBookings(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) LabBookingStatus status,
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(labService.listBookings(principal, status, q, page, size));
    }

    @PatchMapping("/lab-bookings/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'PHARMACIST')")
    public ResponseEntity<LabDtos.LabBookingDto> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody LabDtos.UpdateLabBookingRequest req) {
        return ResponseEntity.ok(labService.updateBookingStatus(id, req));
    }

    @GetMapping("/lab-bookings/{id}/report")
    @PreAuthorize("hasAnyRole('PATIENT', 'PHARMACIST', 'ADMIN')")
    public ResponseEntity<LabDtos.LabBookingDto> getReport(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id) {
        return ResponseEntity.ok(labService.getBookingForReport(principal, id));
    }
}
