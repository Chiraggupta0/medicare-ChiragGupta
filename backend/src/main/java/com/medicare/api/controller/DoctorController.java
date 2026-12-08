package com.medicare.api.controller;

import com.medicare.api.dto.DoctorDtos;
import com.medicare.api.dto.PageResponse;
import com.medicare.api.security.UserPrincipal;
import com.medicare.api.service.DoctorService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/doctors")
public class DoctorController {
    private final DoctorService doctorService;

    public DoctorController(DoctorService doctorService) {
        this.doctorService = doctorService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('PATIENT', 'ADMIN')")
    public ResponseEntity<PageResponse<DoctorDtos.DoctorSummaryDto>> listDoctors(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String specialization,
            @RequestParam(required = false) Integer minExperience,
            @RequestParam(required = false) BigDecimal minRating,
            @RequestParam(required = false) BigDecimal maxFee,
            @RequestParam(required = false) String availability,
            @RequestParam(defaultValue = "rating") String sortBy,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(doctorService.searchDoctors(
                q, specialization, minExperience, minRating, maxFee, availability, sortBy, page, size));
    }

    @GetMapping("/specializations")
    @PreAuthorize("hasAnyRole('PATIENT', 'ADMIN')")
    public ResponseEntity<List<String>> specializations() {
        return ResponseEntity.ok(doctorService.getSpecializations());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('PATIENT', 'ADMIN')")
    public ResponseEntity<DoctorDtos.DoctorDetailDto> getDoctor(@PathVariable Long id) {
        return ResponseEntity.ok(doctorService.getDoctorDetail(id));
    }

    @GetMapping("/{id}/slots")
    @PreAuthorize("hasAnyRole('PATIENT', 'ADMIN')")
    public ResponseEntity<DoctorDtos.SlotsResponse> getSlots(
            @PathVariable Long id,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(doctorService.getDoctorSlots(id, date));
    }

    @PostMapping("/{id}/reviews")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<DoctorDtos.ReviewDto> submitReview(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody DoctorDtos.CreateReviewRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(doctorService.submitReview(principal.getId(), id, req));
    }
}
