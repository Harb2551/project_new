package com.cruzo.repository;

import com.cruzo.entity.DiscountCode;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DiscountCodeRepository extends JpaRepository<DiscountCode, Long> {
    Optional<DiscountCode> findByCodeAndIsActiveTrue(String code);
    List<DiscountCode> findAllByOrderByCodeAsc();
}
