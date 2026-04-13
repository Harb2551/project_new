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
@JsonPropertyOrder({"code", "discountPercent", "maxUses", "maxUsesPerUser", "minBookingDays",
        "currentUses", "expiryDate", "isActive", "canUse", "status"})
public class DiscountCodeListItemDTO {
    private String code;
    private BigDecimal discountPercent;
    private Integer maxUses;
    private Integer maxUsesPerUser;
    private Integer minBookingDays;
    private Integer currentUses;
    private LocalDateTime expiryDate;
    private Boolean isActive;
    private Boolean canUse;
    private String status;
}
