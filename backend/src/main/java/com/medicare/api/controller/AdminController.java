package com.medicare.api.controller;

import com.medicare.api.dto.AdminDtos;
import com.medicare.api.dto.DoctorDtos;
import com.medicare.api.dto.PageResponse;
import com.medicare.api.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {
    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/doctors")
    public ResponseEntity<PageResponse<DoctorDtos.DoctorSummaryDto>> listDoctors(
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(adminService.listAllDoctors(q, page, size));
    }

    @PostMapping("/doctors")
    public ResponseEntity<DoctorDtos.DoctorSummaryDto> createDoctor(
            @Valid @RequestBody AdminDtos.CreateDoctorRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createDoctor(req));
    }

    @PutMapping("/doctors/{id}")
    public ResponseEntity<DoctorDtos.DoctorSummaryDto> updateDoctor(
            @PathVariable Long id,
            @Valid @RequestBody AdminDtos.UpdateDoctorRequest req) {
        return ResponseEntity.ok(adminService.updateDoctor(id, req));
    }

    @GetMapping("/patients")
    public ResponseEntity<PageResponse<AdminDtos.PatientAdminDto>> listPatients(
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(adminService.listPatients(q, page, size));
    }

    @PatchMapping("/patients/{id}/status")
    public ResponseEntity<AdminDtos.PatientAdminDto> updatePatientStatus(
            @PathVariable Long id,
            @Valid @RequestBody AdminDtos.UpdatePatientStatusRequest req) {
        return ResponseEntity.ok(adminService.updatePatientStatus(id, req.isActive()));
    }
}
