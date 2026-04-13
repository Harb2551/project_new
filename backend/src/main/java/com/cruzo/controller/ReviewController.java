package com.cruzo.controller;

import com.cruzo.dto.mapper.DTOMapper;
import com.cruzo.dto.request.CreateReviewRequest;
import com.cruzo.dto.response.ApiResponse;
import com.cruzo.dto.response.ReviewDTO;
import com.cruzo.entity.Car;
import com.cruzo.entity.Review;
import com.cruzo.entity.User;
import com.cruzo.exception.NotFoundException;
import com.cruzo.exception.UnauthorizedException;
import com.cruzo.repository.CarRepository;
import com.cruzo.repository.ReviewRepository;
import com.cruzo.service.ReviewService;
import com.cruzo.util.SecurityUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class ReviewController {

    @Autowired
    private ReviewService reviewService;

    @Autowired
    private CarRepository carRepository;

    @Autowired
    private ReviewRepository reviewRepository;

    @GetMapping("/cars/{carId}/reviews")
    public ResponseEntity<?> getCarReviews(@PathVariable Long carId) {
        Car car = carRepository.findById(carId)
                .orElseThrow(() -> new NotFoundException("Car not found."));

        List<Review> reviews = reviewService.getCarReviews(car);
        List<ReviewDTO> data = reviews.stream().map(DTOMapper::toReviewDTO).toList();
        double avg = car.getRating() != null ?
                Math.round(((Number) car.getRating().getOrDefault("average", 0.0)).doubleValue() * 10.0) / 10.0 : 0.0;
        int count = car.getRating() != null ?
                ((Number) car.getRating().getOrDefault("totalReviews", 0)).intValue() : 0;

        return ResponseEntity.ok(ApiResponse.successReviews(count, avg, data));
    }

    @PostMapping("/cars/{carId}/reviews")
    public ResponseEntity<?> createReview(@PathVariable Long carId,
                                          @RequestBody CreateReviewRequest request) {
        User user = SecurityUtils.getCurrentUser();
        if (user == null) {
            throw new UnauthorizedException("Authentication required.");
        }

        carRepository.findById(carId)
                .orElseThrow(() -> new NotFoundException("Car not found."));

        return ResponseEntity.ok(ApiResponse.success());
    }

    @PutMapping("/reviews/{reviewId}")
    public ResponseEntity<?> updateReview(@PathVariable Long reviewId,
                                          @RequestBody CreateReviewRequest request) {
        User user = SecurityUtils.getCurrentUser();
        Review review = reviewRepository.findByIdAndUser(reviewId, user)
                .orElseThrow(() -> new NotFoundException("Review not found."));

        Review updated = reviewService.updateReview(review, request);
        return ResponseEntity.ok(ApiResponse.success(DTOMapper.toReviewDTO(updated)));
    }

    @DeleteMapping("/reviews/{reviewId}")
    public ResponseEntity<?> deleteReview(@PathVariable Long reviewId) {
        User user = SecurityUtils.getCurrentUser();
        Review review = reviewRepository.findByIdAndUser(reviewId, user)
                .orElseThrow(() -> new NotFoundException("Review not found."));

        reviewService.deleteReview(review);
        return ResponseEntity.ok(ApiResponse.successMessage("Review deleted."));
    }
}
