package com.cruzo.dto.response;

import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonPropertyOrder({"id", "startDate", "endDate", "status"})
public class RentalDTO {
    private Long id;
    private String startDate;
    private String endDate;
    private String status;
}
