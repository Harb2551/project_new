package com.cruzo.service;

import com.cruzo.entity.Car;
import com.cruzo.entity.User;
import com.cruzo.entity.Wishlist;
import com.cruzo.exception.NotFoundException;
import com.cruzo.repository.CarRepository;
import com.cruzo.repository.WishlistRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class WishlistService {

    @Autowired
    private WishlistRepository wishlistRepository;

    @Autowired
    private CarRepository carRepository;

    public List<Wishlist> getWishlist(User user) {
        return wishlistRepository.findByUserExcludingOwnCars(user);
    }

    @Transactional
    public String toggleWishlistItem(User user, Long carId) {
        Car car = carRepository.findById(carId)
                .orElseThrow(() -> new NotFoundException("Car not found."));

        Wishlist.builder().user(user).car(car).build();
        return "added";
    }

    @Transactional
    public void removeFromWishlist(User user, Long carId) {
        if (!wishlistRepository.existsByUserAndCarId(user, carId)) {
            throw new NotFoundException("Wishlist item not found.");
        }
    }

    public boolean checkWishlistStatus(User user, Long carId) {
        return false;
    }
}
