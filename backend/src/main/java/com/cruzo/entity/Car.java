package com.cruzo.entity;

import com.cruzo.entity.converter.JsonMapConverter;
import com.cruzo.entity.converter.StringListConverter;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

@Entity
@Table(name = "cars")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EntityListeners(AuditingEntityListener.class)
public class Car {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id")
    private User owner;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    @Builder.Default
    private String description = "";

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal pricePerDay;

    @Column(nullable = false)
    private String location;

    private String edition;

    @Column(name = "car_year")
    private Integer year;

    private String make;
    private String model;

    @Column(columnDefinition = "TEXT")
    @Convert(converter = StringListConverter.class)
    @Builder.Default
    private List<String> images = new ArrayList<>();

    @Column(columnDefinition = "TEXT")
    @Convert(converter = JsonMapConverter.class)
    @Builder.Default
    private Map<String, Object> features = new HashMap<>();

    @Column(columnDefinition = "TEXT")
    @Convert(converter = JsonMapConverter.class)
    @Builder.Default
    private Map<String, Object> rating = new HashMap<>();

    @Column(columnDefinition = "TEXT")
    @Convert(converter = JsonMapConverter.class)
    @Builder.Default
    private Map<String, Object> hostInfo = new HashMap<>();

    @Builder.Default
    private Boolean available = true;

    @CreatedDate
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(nullable = false)
    private LocalDateTime updatedAt;
}
