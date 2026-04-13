package com.cruzo.repository;

import com.cruzo.entity.Car;
import com.cruzo.entity.Review;
import com.cruzo.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByCarOrderByCreatedAtDesc(Car car);
    boolean existsByCarAndUser(Car car, User user);
    Optional<Review> findByIdAndUser(Long id, User user);
    long countByCar(Car car);

    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.car = :car")
    Double findAverageRatingByCar(@Param("car") Car car);

    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.car.owner = :owner")
    Double findAverageRatingByCarOwner(@Param("owner") User owner);
}
