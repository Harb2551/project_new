package com.cruzo.repository;

import com.cruzo.entity.Booking;
import com.cruzo.entity.Car;
import com.cruzo.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByCarAndStatus(Car car, String status);
    List<Booking> findByCarIdAndStatus(Long carId, String status);
    List<Booking> findByUserOrderByCreatedAtDesc(User user);
    List<Booking> findByUserAndCarIdOrderByCreatedAtDesc(User user, Long carId);
    boolean existsByUserAndStatus(User user, String status);
    long countByCarAndStatus(Car car, String status);

    @Query("SELECT b FROM Booking b WHERE b.car.owner = :owner AND b.status = :status")
    List<Booking> findByCarOwnerAndStatus(@Param("owner") User owner, @Param("status") String status);

    @Query("SELECT b FROM Booking b WHERE b.car.id = :carId AND b.status = 'confirmed' AND b.startDate < :endDate AND b.endDate > :startDate")
    List<Booking> findConflictingBookings(@Param("carId") Long carId, @Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);

    boolean existsByCarAndUserAndStatusAndEndDateBefore(Car car, User user, String status, LocalDateTime date);
}
