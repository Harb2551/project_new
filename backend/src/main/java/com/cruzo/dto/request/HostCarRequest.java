package com.cruzo.dto.request;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class HostCarRequest {
    private String make;
    private String model;
    private String description;
    private BigDecimal pricePerDay;
    private String location;
    private String edition;
    private Integer year;
    private List<String> images;
    private Map<String, Object> features;
    private Boolean available;
}
