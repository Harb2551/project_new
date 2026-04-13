package com.cruzo.dto.response;

import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonPropertyOrder({"id", "ownerId", "title", "description", "pricePerDay", "location",
        "edition", "year", "make", "model", "images", "features", "rating", "hostInfo",
        "available", "createdAt", "updatedAt"})
public class CarDTO {
    private Long id;
    private Long ownerId;
    private String title;
    private String description;
    private BigDecimal pricePerDay;
    private String location;
    private String edition;
    private Integer year;
    private String make;
    private String model;
    private List<String> images;
    private Map<String, Object> features;
    private Map<String, Object> rating;
    private Map<String, Object> hostInfo;
    private Boolean available;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
