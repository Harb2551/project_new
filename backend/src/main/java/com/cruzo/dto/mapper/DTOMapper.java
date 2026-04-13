package com.cruzo.dto.mapper;

import com.cruzo.dto.response.*;
import com.cruzo.entity.*;
import com.cruzo.util.DateUtils;

import java.util.List;

public final class DTOMapper {

    private DTOMapper() {}

    public static UserDTO toUserDTO(User user) {
        if (user == null) return null;
        return UserDTO.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .build();
    }

    public static CarDTO toCarDTO(Car car) {
        if (car == null) return null;
        return CarDTO.builder()
                .id(car.getId())
                .ownerId(car.getOwner() != null ? car.getOwner().getId() : null)
                .title(car.getTitle())
                .description(car.getDescription())
                .pricePerDay(car.getPricePerDay())
                .location(car.getLocation())
                .edition(car.getEdition())
                .year(car.getYear())
                .make(car.getMake())
                .model(car.getModel())
                .images(car.getImages())
                .features(car.getFeatures())
                .rating(car.getRating())
                .hostInfo(car.getHostInfo())
                .available(car.getAvailable())
                .createdAt(car.getCreatedAt())
                .updatedAt(car.getUpdatedAt())
                .build();
    }

    public static CarDetailsDTO toCarDetailsDTO(Car car) {
        if (car == null) return null;
        return CarDetailsDTO.builder()
                .id(car.getId())
                .title(car.getTitle())
                .location(car.getLocation())
                .pricePerDay(car.getPricePerDay())
                .images(car.getImages())
                .build();
    }

    public static BookingDTO toBookingDTO(Booking booking) {
        if (booking == null) return null;

        List<String> codes = booking.getDiscountCodes();
        String discountCode = (codes != null && !codes.isEmpty()) ? codes.get(0) : "";

        int displayDays = DateUtils.calculateDisplayDays(booking.getStartDate(), booking.getEndDate());

        return BookingDTO.builder()
                .id(booking.getId())
                .carId(booking.getCar() != null ? booking.getCar().getId() : null)
                .userId(booking.getUser() != null ? booking.getUser().getId() : null)
                .renterName(booking.getRenterName())
                .renterEmail(booking.getRenterEmail())
                .startDate(booking.getStartDate())
                .endDate(booking.getEndDate())
                .totalPrice(booking.getTotalPrice())
                .originalPrice(booking.getOriginalPrice())
                .discountCode(discountCode)
                .status(booking.getStatus())
                .createdAt(booking.getCreatedAt())
                .updatedAt(booking.getUpdatedAt())
                .carDetails(toCarDetailsDTO(booking.getCar()))
                .days(displayDays)
                .build();
    }

    public static ReviewDTO toReviewDTO(Review review) {
        if (review == null) return null;
        return ReviewDTO.builder()
                .id(review.getId())
                .carId(review.getCar().getId())
                .userId(review.getUser().getId())
                .userName(review.getUser().getName())
                .rating(review.getRating())
                .comment(review.getComment())
                .createdAt(review.getCreatedAt())
                .updatedAt(review.getUpdatedAt())
                .build();
    }

    public static WishlistDTO toWishlistDTO(Wishlist item) {
        if (item == null) return null;
        return WishlistDTO.builder()
                .id(item.getId())
                .userId(item.getUser().getId())
                .carId(item.getCar().getId())
                .car(toCarDTO(item.getCar()))
                .createdAt(item.getCreatedAt())
                .build();
    }

    public static RentalDTO toRentalDTO(Booking booking) {
        if (booking == null) return null;
        return RentalDTO.builder()
                .id(booking.getId())
                .startDate(booking.getStartDate().toString())
                .endDate(booking.getEndDate().toString())
                .status(booking.getStatus())
                .build();
    }

    public static DiscountCodeDTO toDiscountCodeDTO(DiscountCode code) {
        if (code == null) return null;
        return DiscountCodeDTO.builder()
                .code(code.getCode())
                .discountPercent(code.getDiscountPercent())
                .minBookingDays(code.getMinBookingDays())
                .build();
    }

    public static DiscountCodeListItemDTO toDiscountCodeListItemDTO(
            DiscountCode dc, boolean canUse, String status) {
        return DiscountCodeListItemDTO.builder()
                .code(dc.getCode())
                .discountPercent(dc.getDiscountPercent())
                .maxUses(dc.getMaxUses())
                .maxUsesPerUser(dc.getMaxUsesPerUser())
                .minBookingDays(dc.getMinBookingDays())
                .currentUses(dc.getCurrentUses())
                .expiryDate(dc.getExpiryDate())
                .isActive(dc.getIsActive())
                .canUse(canUse)
                .status(status)
                .build();
    }
}
