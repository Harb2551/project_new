package com.cruzo.service;

import com.cruzo.dto.request.CalculatePriceRequest;
import com.cruzo.dto.request.CreateBookingRequest;
import com.cruzo.dto.response.DiscountInfoDTO;
import com.cruzo.dto.response.PriceCalculationDTO;
import com.cruzo.entity.Booking;
import com.cruzo.entity.Car;
import com.cruzo.entity.DiscountCode;
import com.cruzo.entity.User;
import com.cruzo.exception.BadRequestException;
import com.cruzo.exception.ForbiddenException;
import com.cruzo.exception.NotFoundException;
import com.cruzo.repository.BookingRepository;
import com.cruzo.repository.CarRepository;
import com.cruzo.util.DateUtils;
import com.cruzo.util.PricingUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class BookingService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private CarRepository carRepository;

    @Autowired
    private DiscountCodeService discountCodeService;

    public List<Booking> getUserBookings(User user, Long carId) {
        if (carId != null) {
            return bookingRepository.findByUserAndCarIdOrderByCreatedAtDesc(user, carId);
        }
        return bookingRepository.findByUserOrderByCreatedAtDesc(user);
    }

    private boolean hasBookingConflict(Long carId, LocalDateTime startDate, LocalDateTime endDate) {
        List<Booking> bookings = bookingRepository.findByCarIdAndStatus(carId, "confirmed");
        for (Booking b : bookings) {
            if (b.getStartDate() != null && b.getEndDate() != null) {
                if (DateUtils.checkDateRangeOverlap(startDate, endDate, b.getStartDate(), b.getEndDate())) {
                    return true;
                }
            }
        }
        return false;
    }

    private BigDecimal priceForDuration(int duration, BigDecimal dailyRate, LocalDateTime startDate, LocalDateTime endDate) {
        if (startDate.toLocalDate().equals(endDate.toLocalDate())) {
            return dailyRate;
        }
        return PricingUtils.computeRentalCost(duration, dailyRate);
    }

    @Transactional
    public Booking createBooking(User user, CreateBookingRequest request) {
        Long carId = request.getCarId();

        Car car = carRepository.findById(carId)
                .orElseThrow(() -> new NotFoundException("Car not found."));

        if (!car.getAvailable()) {
            throw new BadRequestException("Car is not available.");
        }
        if (car.getOwner().getId().equals(user.getId())) {
            throw new ForbiddenException("You cannot book your own car.");
        }

        LocalDateTime startDate, endDate;
        try {
            startDate = DateUtils.parseDateString(request.getStartDate());
            endDate = DateUtils.parseDateString(request.getEndDate());
        } catch (Exception e) {
            throw new BadRequestException("Invalid date format: " + e.getMessage());
        }

        LocalDateTime now = LocalDateTime.now();
        if (startDate.isBefore(now)) {
            throw new BadRequestException("Start date cannot be in the past.");
        }
        if (!endDate.isAfter(startDate)) {
            throw new BadRequestException("End date must be after start date.");
        }

        int rentalDuration = DateUtils.calculateRentalDuration(startDate, endDate);
        if (rentalDuration <= 0) {
            throw new BadRequestException("Invalid rental duration.");
        }

        if (hasBookingConflict(carId, startDate, endDate)) {
            throw new BadRequestException("Car is not available for the selected dates.");
        }

        BigDecimal totalPrice = priceForDuration(rentalDuration, car.getPricePerDay(), startDate, endDate);
        BigDecimal originalPrice = totalPrice;

        String discountCode = request.getDiscountCode();
        List<String> discountCodesApplied = new ArrayList<>();
        if (discountCode != null && !discountCode.isBlank()) {
            DiscountCode validated = discountCodeService.checkCode(discountCode, user, rentalDuration);
            BigDecimal[] discountResult = discountCodeService.applyDiscount(totalPrice, validated);
            totalPrice = discountResult[0];
            discountCodesApplied.add(validated.getCode());
        }

        String renterEmail = request.getRenterEmail();
        if (renterEmail != null && !renterEmail.isBlank() && !renterEmail.equals(user.getEmail())) {
            throw new BadRequestException("renterEmail must match authenticated user's email.");
        }

        Booking booking = Booking.builder()
                .car(car)
                .carTitle(car.getTitle())
                .carPricePerDay(car.getPricePerDay())
                .user(user)
                .renterName(user.getName())
                .renterEmail(user.getEmail())
                .startDate(startDate)
                .endDate(endDate)
                .totalPrice(totalPrice.setScale(2, RoundingMode.HALF_UP))
                .originalPrice(originalPrice.setScale(2, RoundingMode.HALF_UP))
                .discountCodes(discountCodesApplied)
                .status("confirmed")
                .build();

        booking = bookingRepository.save(booking);
        syncCarTripMetadata(car);
        return booking;
    }

    public Booking cancelBooking(User user, Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new NotFoundException("Booking not found."));
        if (!booking.getUser().getId().equals(user.getId())) {
            throw new ForbiddenException("You do not have permission to cancel this booking.");
        }
        if ("cancelled".equals(booking.getStatus())) {
            throw new BadRequestException("Booking is already cancelled.");
        }
        booking.setStatus("cancelled");
        booking = bookingRepository.save(booking);
        syncCarTripMetadata(booking.getCar());
        return booking;
    }

    public PriceCalculationDTO calculatePrice(CalculatePriceRequest request, User user) {
        if (request.getCarId() == null || request.getStartDate() == null || request.getEndDate() == null) {
            throw new BadRequestException("carId, startDate, and endDate are required.");
        }

        Car car = carRepository.findById(request.getCarId())
                .orElseThrow(() -> new NotFoundException("Car not found."));

        LocalDateTime startDate, endDate;
        try {
            startDate = DateUtils.parseDateString(request.getStartDate());
            endDate = DateUtils.parseDateString(request.getEndDate());
        } catch (Exception e) {
            throw new BadRequestException("Invalid date format.");
        }

        if (!endDate.isAfter(startDate)) {
            throw new BadRequestException("End date must be after start date.");
        }

        int rentalDuration = DateUtils.calculateRentalDuration(startDate, endDate);
        if (rentalDuration <= 0) {
            throw new BadRequestException("Invalid rental duration.");
        }

        BigDecimal basePrice = priceForDuration(rentalDuration, car.getPricePerDay(), startDate, endDate);
        int displayDays = startDate.toLocalDate().equals(endDate.toLocalDate()) ? 1 :
                DateUtils.calculateDisplayDays(startDate, endDate);

        BigDecimal totalPrice = basePrice;
        DiscountInfoDTO discountInfo = null;
        String discountCode = request.getDiscountCode();
        if (discountCode != null && !discountCode.isBlank()) {
            DiscountCode validated = discountCodeService.checkCode(discountCode, user, rentalDuration);
            BigDecimal[] discountResult = discountCodeService.applyDiscount(basePrice, validated);
            totalPrice = discountResult[0];
            discountInfo = DiscountInfoDTO.builder()
                    .code(validated.getCode())
                    .amount(discountResult[1])
                    .build();
        }

        return PriceCalculationDTO.builder()
                .days(displayDays)
                .pricePerDay(car.getPricePerDay())
                .basePrice(basePrice)
                .totalPrice(totalPrice)
                .discount(discountInfo)
                .build();
    }

    public void syncCarTripMetadata(Car car) {
        if (car == null) return;

        long totalTrips = bookingRepository.countByCarAndStatus(car, "confirmed");
        Map<String, Object> ratingPayload = new LinkedHashMap<>(car.getRating() != null ? car.getRating() : new HashMap<>());
        ratingPayload.put("totalTrips", (int) totalTrips);
        car.setRating(ratingPayload);

        long hostTotalTrips = bookingRepository.findByCarOwnerAndStatus(car.getOwner(), "confirmed").size();
        Map<String, Object> hostPayload = new LinkedHashMap<>(car.getHostInfo() != null ? car.getHostInfo() : new HashMap<>());
        hostPayload.put("totalTrips", (int) hostTotalTrips);
        car.setHostInfo(hostPayload);

        carRepository.save(car);
    }
}
