package com.cruzo.dto.response;

import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonPropertyOrder({"id", "userId", "carId", "car", "createdAt"})
public class WishlistDTO {
    private Long id;
    private Long userId;
    private Long carId;
    private CarDTO car;
    private LocalDateTime createdAt;
}
