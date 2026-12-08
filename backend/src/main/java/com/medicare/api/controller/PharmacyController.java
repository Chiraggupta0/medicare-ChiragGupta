package com.medicare.api.controller;

import com.medicare.api.dto.PageResponse;
import com.medicare.api.dto.PharmacyDtos;
import com.medicare.api.entity.OrderStatus;
import com.medicare.api.security.UserPrincipal;
import com.medicare.api.service.PharmacyService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class PharmacyController {
    private final PharmacyService pharmacyService;

    public PharmacyController(PharmacyService pharmacyService) {
        this.pharmacyService = pharmacyService;
    }

    @GetMapping("/medicines")
    @PreAuthorize("hasAnyRole('PATIENT', 'DOCTOR', 'PHARMACIST', 'ADMIN')")
    public ResponseEntity<PageResponse<PharmacyDtos.MedicineDto>> listMedicines(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String category,
            @RequestParam(defaultValue = "false") boolean lowStockOnly,
            @RequestParam(defaultValue = "false") boolean includeInactive,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(pharmacyService.listMedicines(
                principal, q, category, lowStockOnly, includeInactive, page, size));
    }

    @GetMapping("/medicines/categories")
    @PreAuthorize("hasAnyRole('PATIENT', 'DOCTOR', 'PHARMACIST', 'ADMIN')")
    public ResponseEntity<List<String>> categories() {
        return ResponseEntity.ok(pharmacyService.getCategories());
    }

    @PostMapping("/medicines")
    @PreAuthorize("hasAnyRole('PHARMACIST', 'ADMIN')")
    public ResponseEntity<PharmacyDtos.MedicineDto> createMedicine(
            @Valid @RequestBody PharmacyDtos.MedicineRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(pharmacyService.createMedicine(req));
    }

    @PutMapping("/medicines/{id}")
    @PreAuthorize("hasAnyRole('PHARMACIST', 'ADMIN')")
    public ResponseEntity<PharmacyDtos.MedicineDto> updateMedicine(
            @PathVariable Long id,
            @Valid @RequestBody PharmacyDtos.MedicineRequest req) {
        return ResponseEntity.ok(pharmacyService.updateMedicine(id, req));
    }

    @DeleteMapping("/medicines/{id}")
    @PreAuthorize("hasAnyRole('PHARMACIST', 'ADMIN')")
    public ResponseEntity<Map<String, String>> deactivateMedicine(@PathVariable Long id) {
        pharmacyService.deactivateMedicine(id);
        return ResponseEntity.ok(Map.of("message", "Medicine deactivated"));
    }

    @PostMapping("/orders")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<PharmacyDtos.OrderDto> createOrder(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody PharmacyDtos.CreateOrderRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(pharmacyService.createOrder(principal, req));
    }

    @GetMapping("/orders")
    @PreAuthorize("hasAnyRole('PATIENT', 'PHARMACIST', 'ADMIN')")
    public ResponseEntity<PageResponse<PharmacyDtos.OrderDto>> listOrders(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) OrderStatus status,
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(pharmacyService.listOrders(principal, status, q, page, size));
    }

    @PatchMapping("/orders/{id}/status")
    @PreAuthorize("hasAnyRole('PATIENT', 'PHARMACIST', 'ADMIN')")
    public ResponseEntity<PharmacyDtos.OrderDto> updateOrderStatus(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody PharmacyDtos.UpdateOrderStatusRequest req) {
        return ResponseEntity.ok(pharmacyService.updateOrderStatus(principal, id, req.status()));
    }
}
