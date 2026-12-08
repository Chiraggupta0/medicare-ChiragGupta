package com.medicare.api.repository;

import com.medicare.api.entity.Medicine;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface MedicineRepository extends JpaRepository<Medicine, Long> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT m FROM Medicine m WHERE m.id = :id")
    Optional<Medicine> findByIdForUpdate(@Param("id") Long id);

    @Query("SELECT m FROM Medicine m WHERE " +
            "(:activeOnly = false OR m.isActive = true) " +
            "AND (:category = '' OR LOWER(m.category) = LOWER(:category)) " +
            "AND (:lowStockOnly = false OR m.stock < 10) " +
            "AND (:q = '' OR LOWER(m.name) LIKE LOWER(CONCAT('%', :q, '%')) OR LOWER(m.category) LIKE LOWER(CONCAT('%', :q, '%'))) " +
            "ORDER BY m.name ASC")
    Page<Medicine> searchMedicines(@Param("q") String q,
                                   @Param("category") String category,
                                   @Param("activeOnly") boolean activeOnly,
                                   @Param("lowStockOnly") boolean lowStockOnly,
                                   Pageable pageable);

    List<Medicine> findByIsActiveTrueAndStockLessThanOrderByStockAsc(int threshold);
    long countByIsActiveTrueAndStockLessThan(int threshold);
    long countByIsActiveTrueAndStockEquals(int stock);
    long countByIsActiveTrueAndExpiryDateBefore(LocalDate date);

    @Query("SELECT DISTINCT m.category FROM Medicine m WHERE m.isActive = true ORDER BY m.category")
    List<String> findCategories();
}
