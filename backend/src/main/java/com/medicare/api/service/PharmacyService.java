package com.medicare.api.service;

import com.medicare.api.dto.PageResponse;
import com.medicare.api.dto.PharmacyDtos;
import com.medicare.api.entity.*;
import com.medicare.api.exception.ApiException;
import com.medicare.api.repository.*;
import com.medicare.api.security.UserPrincipal;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class PharmacyService {
    private final MedicineRepository medicineRepository;
    private final PharmacyOrderRepository orderRepository;
    private final PatientRepository patientRepository;
    private final PrescriptionRepository prescriptionRepository;
    private final DtoMapper mapper;

    public PharmacyService(MedicineRepository medicineRepository,
                           PharmacyOrderRepository orderRepository,
                           PatientRepository patientRepository,
                           PrescriptionRepository prescriptionRepository,
                           DtoMapper mapper) {
        this.medicineRepository = medicineRepository;
        this.orderRepository = orderRepository;
        this.patientRepository = patientRepository;
        this.prescriptionRepository = prescriptionRepository;
        this.mapper = mapper;
    }

    public PageResponse<PharmacyDtos.MedicineDto> listMedicines(
            UserPrincipal principal, String q, String category, boolean lowStockOnly, boolean includeInactive, int page, int size) {
        boolean activeOnly = !(includeInactive && (principal.getRole() == Role.ADMIN || principal.getRole() == Role.PHARMACIST));
        String search = q == null ? "" : q.trim();
        String cat = category == null || category.equalsIgnoreCase("All") ? "" : category.trim();
        Page<Medicine> p = medicineRepository.searchMedicines(search, cat, activeOnly, lowStockOnly, PageRequest.of(page, size));
        return PageResponse.from(p, mapper::toMedicineDto);
    }

    public List<String> getCategories() {
        return medicineRepository.findCategories();
    }

    @Transactional
    public PharmacyDtos.MedicineDto createMedicine(PharmacyDtos.MedicineRequest req) {
        Medicine med = new Medicine();
        applyMedicineRequest(med, req);
        med = medicineRepository.save(med);
        return mapper.toMedicineDto(med);
    }

    @Transactional
    public PharmacyDtos.MedicineDto updateMedicine(Long id, PharmacyDtos.MedicineRequest req) {
        Medicine med = medicineRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Medicine not found"));
        applyMedicineRequest(med, req);
        med = medicineRepository.save(med);
        return mapper.toMedicineDto(med);
    }

    @Transactional
    public void deactivateMedicine(Long id) {
        Medicine med = medicineRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Medicine not found"));
        med.setIsActive(false);
        medicineRepository.save(med);
    }

    @Transactional
    public PharmacyDtos.OrderDto createOrder(UserPrincipal principal, PharmacyDtos.CreateOrderRequest req) {
        if (principal.getRole() != Role.PATIENT) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only patients can place medicine orders");
        }
        Patient patient = patientRepository.findByUserId(principal.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Patient profile not found"));

        Prescription rx = null;
        if (req.prescriptionId() != null) {
            rx = prescriptionRepository.findById(req.prescriptionId())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Prescription not found"));
            if (!rx.getPatient().getId().equals(patient.getId())) {
                throw new ApiException(HttpStatus.FORBIDDEN, "Cannot order against another patient's prescription");
            }
        }

        // Merge duplicate medicine IDs in the request so stock checks are exact
        Map<Long, Integer> requestedQtyByMed = new LinkedHashMap<>();
        for (PharmacyDtos.OrderItemRequest itemReq : req.items()) {
            requestedQtyByMed.merge(itemReq.medicineId(), itemReq.qty(), Integer::sum);
        }

        PharmacyOrder order = new PharmacyOrder();
        order.setPatient(patient);
        order.setPrescription(rx);
        order.setStatus(OrderStatus.PENDING);

        BigDecimal total = BigDecimal.ZERO;
        LocalDate today = LocalDate.now();

        for (Map.Entry<Long, Integer> entry : requestedQtyByMed.entrySet()) {
            Long medId = entry.getKey();
            int qty = entry.getValue();

            // Pessimistic lock prevents concurrent race conditions from pushing stock negative (R4)
            Medicine med = medicineRepository.findByIdForUpdate(medId)
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Medicine not found: " + medId));

            if (!Boolean.TRUE.equals(med.getIsActive())) {
                throw new ApiException(HttpStatus.BAD_REQUEST, med.getName() + " is currently unavailable");
            }
            // R8: Expired medicines cannot be ordered
            if (med.getExpiryDate().isBefore(today)) {
                throw new ApiException(HttpStatus.BAD_REQUEST,
                        med.getName() + " is expired (expired on " + med.getExpiryDate() + ") and cannot be ordered");
            }
            // R4: Stock never goes negative
            if (med.getStock() <= 0) {
                throw new ApiException(HttpStatus.BAD_REQUEST, med.getName() + " is out of stock");
            }
            if (med.getStock() < qty) {
                throw new ApiException(HttpStatus.BAD_REQUEST,
                        "Only " + med.getStock() + " left in stock for " + med.getName());
            }

            med.setStock(med.getStock() - qty);
            medicineRepository.save(med);

            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setMedicine(med);
            orderItem.setQty(qty);
            orderItem.setPrice(med.getPrice());
            order.getItems().add(orderItem);

            total = total.add(med.getPrice().multiply(BigDecimal.valueOf(qty)));
        }

        order.setTotalAmount(total);
        order = orderRepository.save(order);
        return mapper.toOrderDto(order);
    }

    public PageResponse<PharmacyDtos.OrderDto> listOrders(
            UserPrincipal principal, OrderStatus status, String q, int page, int size) {
        PageRequest pageable = PageRequest.of(page, size);
        if (principal.getRole() == Role.PATIENT) {
            Patient patient = patientRepository.findByUserId(principal.getId())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Patient profile not found"));
            Page<PharmacyOrder> p = orderRepository.findForPatient(patient.getId(), status, pageable);
            return PageResponse.from(p, mapper::toOrderDto);
        }
        if (principal.getRole() == Role.PHARMACIST || principal.getRole() == Role.ADMIN) {
            String search = q == null ? "" : q.trim();
            Page<PharmacyOrder> p = orderRepository.findAllFiltered(status, search, pageable);
            return PageResponse.from(p, mapper::toOrderDto);
        }
        throw new ApiException(HttpStatus.FORBIDDEN, "Doctors cannot access pharmacy orders");
    }

    @Transactional
    public PharmacyDtos.OrderDto updateOrderStatus(
            UserPrincipal principal, Long orderId, OrderStatus newStatus) {
        PharmacyOrder order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found"));

        if (principal.getRole() == Role.PATIENT) {
            Patient patient = patientRepository.findByUserId(principal.getId())
                    .orElseThrow(() -> new ApiException(HttpStatus.FORBIDDEN, "Patient profile not found"));
            if (!order.getPatient().getId().equals(patient.getId())) {
                throw new ApiException(HttpStatus.FORBIDDEN, "Cannot modify another patient's order");
            }
            if (newStatus != OrderStatus.CANCELLED) {
                throw new ApiException(HttpStatus.FORBIDDEN, "Patients can only cancel pending orders");
            }
        } else if (principal.getRole() != Role.PHARMACIST && principal.getRole() != Role.ADMIN) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Insufficient permissions");
        }

        if (order.getStatus() == OrderStatus.DELIVERED) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Delivered orders cannot be changed");
        }
        if (order.getStatus() == OrderStatus.CANCELLED) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Order is already cancelled");
        }

        // Restore stock when a PENDING order is cancelled
        if (newStatus == OrderStatus.CANCELLED) {
            for (OrderItem item : order.getItems()) {
                Medicine med = medicineRepository.findByIdForUpdate(item.getMedicine().getId())
                        .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Medicine not found"));
                med.setStock(med.getStock() + item.getQty());
                medicineRepository.save(med);
            }
        }

        order.setStatus(newStatus);
        order = orderRepository.save(order);
        return mapper.toOrderDto(order);
    }

    private void applyMedicineRequest(Medicine med, PharmacyDtos.MedicineRequest req) {
        med.setName(req.name().trim());
        med.setCategory(req.category().trim());
        med.setDescription(req.description());
        med.setPrice(req.price());
        med.setStock(req.stock());
        med.setExpiryDate(req.expiryDate());
        med.setIsActive(req.isActive() != null ? req.isActive() : true);
    }
}
