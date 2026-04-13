package com.cruzo.dto.request;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CalculatePriceRequest {
    private Long carId;
    private String startDate;
    private String endDate;
    private String discountCode;
}
