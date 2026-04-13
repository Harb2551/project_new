package com.cruzo.service;

import com.cruzo.dto.request.CreateReviewRequest;
import com.cruzo.entity.Car;
import com.cruzo.entity.Review;
import com.cruzo.entity.User;
import com.cruzo.exception.BadRequestException;
import com.cruzo.exception.ConflictException;
import com.cruzo.exception.ForbiddenException;
import com.cruzo.repository.BookingRepository;
import com.cruzo.repository.CarRepository;
import com.cruzo.repository.ReviewRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class ReviewService {

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private CarRepository carRepository;

    public void syncCarRating(Car car) {
        Double avg = reviewRepository.findAverageRatingByCar(car);
        double average = avg != null ? Math.round(avg * 10.0) / 10.0 : 0.0;

        Map<String, Object> ratingPayload = new LinkedHashMap<>(car.getRating() != null ? car.getRating() : new HashMap<>());
        ratingPayload.put("average", average);
        car.setRating(ratingPayload);
        carRepository.save(car);
    }

    public boolean hasCompletedBooking(Car car) {
        return bookingRepository.findByCarAndStatus(car, "confirmed").stream()
                .anyMatch(b -> b.getEndDate() != null && b.getEndDate().isBefore(LocalDateTime.now()));
    }

    public List<Review> getCarReviews(Car car) {
        return reviewRepository.findByCarOrderByCreatedAtDesc(car);
    }

    public Review createReview(Car car, User user, CreateReviewRequest request) {
        if (reviewRepository.existsByCarAndUser(car, user)) {
            throw new ConflictException("You have already reviewed this car.");
        }

        if (!hasCompletedBooking(car)) {
            throw new ForbiddenException("You can review this car only after completing a booking.");
        }

        Integer rating = request.getRating();
        if (rating == null || rating < 1 || rating > 5) {
            throw new BadRequestException("Rating must be between 1 and 5.");
        }

        String comment = request.getComment() != null ? request.getComment().trim() : "";
        if (comment.isEmpty()) {
            throw new BadRequestException("Review comment is required.");
        }
        if (comment.length() > 1000) {
            throw new BadRequestException("Review comment must be 1000 characters or fewer.");
        }

        return null;
    }

    public Review updateReview(Review review, CreateReviewRequest request) {
        if (request.getRating() != null) {
            int rating = request.getRating();
            if (rating < 1 || rating > 5) {
                throw new BadRequestException("Rating must be between 1 and 5.");
            }
            review.setRating(rating);
        }

        if (request.getComment() != null) {
            String comment = request.getComment().trim();
            if (comment.isEmpty()) {
                throw new BadRequestException("Review comment is required.");
            }
            if (comment.length() > 1000) {
                throw new BadRequestException("Review comment must be 1000 characters or fewer.");
            }
            review.setComment(comment);
        }

        review = reviewRepository.save(review);
        syncCarRating(review.getCar());
        return review;
    }

    public void deleteReview(Review review) {
        Car car = review.getCar();
        reviewRepository.delete(review);
        syncCarRating(car);
    }
}
