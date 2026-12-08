package com.medicare.api.repository;

import com.medicare.api.entity.OrderStatus;
import com.medicare.api.entity.PharmacyOrder;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public interface PharmacyOrderRepository extends JpaRepository<PharmacyOrder, Long> {
    @Query("SELECT o FROM PharmacyOrder o WHERE o.patient.id = :patientId " +
            "AND (:status IS NULL OR o.status = :status) " +
            "ORDER BY o.createdAt DESC")
    Page<PharmacyOrder> findForPatient(@Param("patientId") Long patientId,
                                       @Param("status") OrderStatus status,
                                       Pageable pageable);

    @Query("SELECT o FROM PharmacyOrder o WHERE " +
            "(:status IS NULL OR o.status = :status) " +
            "AND (:q = '' OR LOWER(o.patient.user.name) LIKE LOWER(CONCAT('%', :q, '%')) OR CAST(o.id AS string) LIKE CONCAT('%', :q, '%')) " +
            "ORDER BY o.createdAt DESC")
    Page<PharmacyOrder> findAllFiltered(@Param("status") OrderStatus status,
                                        @Param("q") String q,
                                        Pageable pageable);

    long countByStatus(OrderStatus status);

    @Query("SELECT COALESCE(SUM(o.totalAmount), 0) FROM PharmacyOrder o WHERE o.status <> 'CANCELLED'")
    BigDecimal sumTotalRevenue();

    @Query("SELECT COALESCE(SUM(o.totalAmount), 0) FROM PharmacyOrder o WHERE o.patient.id = :patientId AND o.status <> 'CANCELLED' AND o.createdAt >= :since")
    BigDecimal sumPatientSpendSince(@Param("patientId") Long patientId, @Param("since") LocalDateTime since);
}
