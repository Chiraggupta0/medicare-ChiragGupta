package com.medicare.api.repository;

import com.medicare.api.entity.LabTest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface LabTestRepository extends JpaRepository<LabTest, Long> {
    @Query("SELECT t FROM LabTest t WHERE (:q = '' OR LOWER(t.name) LIKE LOWER(CONCAT('%', :q, '%')) OR LOWER(COALESCE(t.description, '')) LIKE LOWER(CONCAT('%', :q, '%'))) ORDER BY t.name ASC")
    Page<LabTest> search(@Param("q") String q, Pageable pageable);
}
