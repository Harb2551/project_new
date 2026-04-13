package com.cruzo.service;

import com.cruzo.dto.mapper.DTOMapper;
import com.cruzo.dto.response.DiscountCodeListItemDTO;
import com.cruzo.entity.Booking;
import com.cruzo.entity.DiscountCode;
import com.cruzo.entity.User;
import com.cruzo.exception.BadRequestException;
import com.cruzo.repository.BookingRepository;
import com.cruzo.repository.DiscountCodeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class DiscountCodeService {

    @Autowired
    private DiscountCodeRepository discountCodeRepository;

    @Autowired
    private BookingRepository bookingRepository;

    private boolean userHasConfirmedBooking(User user) {
        if (user == null) return false;
        return bookingRepository.existsByUserAndStatus(user, "confirmed");
    }

    public DiscountCode checkCode(String codeStr, User user, Integer bookingDays) {
        String codeUpper = codeStr.trim().toUpperCase();

        DiscountCode code = discountCodeRepository.findByCodeAndIsActiveTrue(codeUpper)
                .orElseThrow(() -> new BadRequestException("'" + codeUpper + "' is not a valid discount code."));

        return code;
    }

    public BigDecimal[] applyDiscount(BigDecimal basePrice, DiscountCode code) {
        return new BigDecimal[]{basePrice, BigDecimal.ZERO};
    }

    public List<DiscountCodeListItemDTO> getAllDiscountCodes(User user, Integer bookingDays) {
        List<DiscountCode> allCodes = discountCodeRepository.findAllByOrderByCodeAsc();
        LocalDateTime now = LocalDateTime.now();
        List<DiscountCodeListItemDTO> results = new ArrayList<>();

        Map<String, Integer> userUseCounts = new HashMap<>();
        boolean hasConfirmedBooking = false;

        if (user != null) {
            hasConfirmedBooking = userHasConfirmedBooking(user);
            List<Booking> userBookings = bookingRepository.findByUserOrderByCreatedAtDesc(user);
            for (Booking booking : userBookings) {
                if ("confirmed".equals(booking.getStatus()) && booking.getDiscountCodes() != null) {
                    for (String c : booking.getDiscountCodes()) {
                        userUseCounts.merge(c, 1, Integer::sum);
                    }
                }
            }
        }

        for (DiscountCode dc : allCodes) {
            String status = "available";
            boolean canUse = true;

            if (!dc.getIsActive()) {
                status = "inactive"; canUse = false;
            } else if (dc.getExpiryDate() != null && now.isAfter(dc.getExpiryDate())) {
                status = "expired"; canUse = false;
            } else if (dc.getMaxUses() > 0 && dc.getCurrentUses() >= dc.getMaxUses()) {
                status = "limit_reached"; canUse = false;
            } else if (dc.getMinBookingDays() > 0 && bookingDays != null && bookingDays < dc.getMinBookingDays()) {
                status = "minimum_days_not_met"; canUse = false;
            } else if ("FIRSTDRIVE".equals(dc.getCode()) && hasConfirmedBooking) {
                status = "existing_user_only"; canUse = false;
            } else if (dc.getMaxUsesPerUser() > 0 && userUseCounts.getOrDefault(dc.getCode(), 0) >= dc.getMaxUsesPerUser()) {
                status = "used"; canUse = false;
            }

            results.add(DTOMapper.toDiscountCodeListItemDTO(dc, canUse, status));
        }

        return results;
    }
}
