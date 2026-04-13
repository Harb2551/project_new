package com.cruzo.dto.response;

import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonPropertyOrder({"id", "title", "location", "pricePerDay", "images"})
public class CarDetailsDTO {
    private Long id;
    private String title;
    private String location;
    private BigDecimal pricePerDay;
    private List<String> images;
}
