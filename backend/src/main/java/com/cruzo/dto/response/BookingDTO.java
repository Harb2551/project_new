package com.cruzo.dto.response;

import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonPropertyOrder({"id", "carId", "userId", "renterName", "renterEmail", "startDate", "endDate",
        "totalPrice", "originalPrice", "discountCode", "status", "createdAt", "updatedAt",
        "carDetails", "days"})
public class BookingDTO {
    private Long id;
    private Long carId;
    private Long userId;
    private String renterName;
    private String renterEmail;
    private LocalDateTime startDate;
    private LocalDateTime endDate;
    private BigDecimal totalPrice;
    private BigDecimal originalPrice;
    private String discountCode;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private CarDetailsDTO carDetails;
    private Integer days;
}
