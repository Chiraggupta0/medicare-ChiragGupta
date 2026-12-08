package com.medicare.api.dto;

import com.medicare.api.entity.OrderStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class PharmacyDtos {

    public record MedicineRequest(
            @NotBlank(message = "Medicine name is required")
            String name,

            @NotBlank(message = "Category is required")
            String category,

            String description,

            @NotNull(message = "Price is required")
            @DecimalMin(value = "0.0", message = "Price must be >= 0")
            BigDecimal price,

            @NotNull(message = "Stock is required")
            @Min(value = 0, message = "Stock cannot be negative")
            Integer stock,

            @NotNull(message = "Expiry date is required")
            LocalDate expiryDate,

            Boolean isActive
    ) {}

    public record MedicineDto(
            Long id,
            String name,
            String category,
            String description,
            BigDecimal price,
            Integer stock,
            LocalDate expiryDate,
            Boolean isActive,
            boolean lowStock,
            boolean outOfStock,
            boolean expired
    ) {}

    public record OrderItemRequest(
            @NotNull(message = "Medicine ID is required")
            Long medicineId,

            @NotNull(message = "Quantity is required")
            @Min(value = 1, message = "Quantity must be at least 1")
            Integer qty
    ) {}

    public record CreateOrderRequest(
            Long prescriptionId,

            @NotEmpty(message = "Order must contain at least one item")
            @Valid
            List<OrderItemRequest> items
    ) {}

    public record UpdateOrderStatusRequest(
            @NotNull(message = "Status is required")
            OrderStatus status
    ) {}

    public record OrderItemDto(
            Long id,
            Long medicineId,
            String medicineName,
            Integer qty,
            BigDecimal price,
            BigDecimal lineTotal
    ) {}

    public record OrderDto(
            Long id,
            Long patientId,
            String patientName,
            String patientPhone,
            Long prescriptionId,
            BigDecimal totalAmount,
            OrderStatus status,
            LocalDateTime createdAt,
            List<OrderItemDto> items
    ) {}
}
