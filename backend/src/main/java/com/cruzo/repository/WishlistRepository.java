package com.cruzo.repository;

import com.cruzo.entity.User;
import com.cruzo.entity.Wishlist;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface WishlistRepository extends JpaRepository<Wishlist, Long> {
    @Query("SELECT w FROM Wishlist w WHERE w.user = :user AND w.car.owner <> :user")
    List<Wishlist> findByUserExcludingOwnCars(@Param("user") User user);

    Optional<Wishlist> findByUserAndCarId(User user, Long carId);
    boolean existsByUserAndCarId(User user, Long carId);
    void deleteByUserAndCarId(User user, Long carId);
}
