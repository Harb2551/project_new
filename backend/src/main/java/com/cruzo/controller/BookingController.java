package com.cruzo.controller;

import com.cruzo.dto.mapper.DTOMapper;
import com.cruzo.dto.request.CalculatePriceRequest;
import com.cruzo.dto.request.CreateBookingRequest;
import com.cruzo.dto.response.ApiResponse;
import com.cruzo.dto.response.BookingDTO;
import com.cruzo.entity.Booking;
import com.cruzo.entity.User;
import com.cruzo.service.BookingService;
import com.cruzo.util.SecurityUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    @Autowired
    private BookingService bookingService;

    @GetMapping({"", "/"})
    public ResponseEntity<?> getBookings(@RequestParam(required = false) Long carId) {
        User user = SecurityUtils.getCurrentUser();
        List<BookingDTO> data = bookingService.getUserBookings(user, carId)
                .stream().map(DTOMapper::toBookingDTO).toList();
        return ResponseEntity.ok(ApiResponse.successWithCount(data));
    }

    @PostMapping({"", "/"})
    public ResponseEntity<?> createBooking(@RequestBody CreateBookingRequest request) {
        User user = SecurityUtils.getCurrentUser();
        Booking booking = bookingService.createBooking(user, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.successWithMessageAndData("Booking created successfully.", DTOMapper.toBookingDTO(booking)));
    }

    @PostMapping("/calculate-price")
    public ResponseEntity<?> calculatePrice(@RequestBody CalculatePriceRequest request) {
        User user = SecurityUtils.getCurrentUser();
        return ResponseEntity.ok(ApiResponse.success(bookingService.calculatePrice(request, user)));
    }

    @PutMapping("/{bookingId}/cancel")
    public ResponseEntity<?> cancelBookingPut(@PathVariable Long bookingId) {
        return doCancelBooking(bookingId);
    }

    @DeleteMapping("/{bookingId}/cancel")
    public ResponseEntity<?> cancelBookingDelete(@PathVariable Long bookingId) {
        return doCancelBooking(bookingId);
    }

    private ResponseEntity<?> doCancelBooking(Long bookingId) {
        User user = SecurityUtils.getCurrentUser();
        Booking booking = bookingService.cancelBooking(user, bookingId);
        return ResponseEntity.ok(
                ApiResponse.successWithMessageAndData("Booking cancelled successfully.", DTOMapper.toBookingDTO(booking)));
    }
}
