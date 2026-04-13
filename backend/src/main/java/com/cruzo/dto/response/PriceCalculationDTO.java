package com.cruzo.dto.response;

import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonPropertyOrder({"days", "pricePerDay", "basePrice", "totalPrice", "discount"})
public class PriceCalculationDTO {
    private Integer days;
    private BigDecimal pricePerDay;
    private BigDecimal basePrice;
    private BigDecimal totalPrice;
    private DiscountInfoDTO discount;
}
