package com.cruzo.repository;

import com.cruzo.entity.Car;
import com.cruzo.entity.User;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CarRepository extends JpaRepository<Car, Long> {
    List<Car> findByAvailableTrue();
    List<Car> findByAvailableTrueAndLocationContainingIgnoreCase(String location);
    List<Car> findByOwner(User owner);
    List<Car> findByOwner(User owner, Sort sort);
}
