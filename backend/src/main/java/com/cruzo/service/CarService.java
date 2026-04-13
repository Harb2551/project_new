package com.cruzo.service;

import com.cruzo.dto.request.HostCarRequest;
import com.cruzo.entity.Booking;
import com.cruzo.entity.Car;
import com.cruzo.entity.User;
import com.cruzo.exception.BadRequestException;
import com.cruzo.exception.ForbiddenException;
import com.cruzo.exception.NotFoundException;
import com.cruzo.repository.BookingRepository;
import com.cruzo.repository.CarRepository;
import com.cruzo.util.DateUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class CarService {

    @Autowired
    private CarRepository carRepository;

    @Autowired
    private BookingRepository bookingRepository;

    public List<Car> searchCars(String location, String startDateStr, String endDateStr) {
        List<Car> cars;
        if (location != null && !location.isBlank()) {
            cars = carRepository.findByAvailableTrueAndLocationContainingIgnoreCase(location);
        } else {
            cars = carRepository.findByAvailableTrue();
        }

        if (startDateStr != null && !startDateStr.isBlank() && endDateStr != null && !endDateStr.isBlank()) {
            try {
                LocalDateTime startDt = DateUtils.parseDateString(startDateStr);
                LocalDateTime endDt = DateUtils.parseDateString(endDateStr);

                List<Booking> allConfirmed = bookingRepository.findAll().stream()
                        .filter(b -> "confirmed".equals(b.getStatus()) &&
                                b.getStartDate().isBefore(endDt) &&
                                b.getEndDate().isAfter(startDt))
                        .toList();
                Set<Long> conflicting = allConfirmed.stream()
                        .map(b -> b.getCar().getId())
                        .collect(Collectors.toSet());

                cars = cars.stream()
                        .filter(car -> !conflicting.contains(car.getId()))
                        .toList();
            } catch (Exception e) {
                throw new BadRequestException("Invalid date format: " + e.getMessage());
            }
        }

        return cars;
    }

    public Car getCar(Long carId) {
        return carRepository.findById(carId)
                .orElseThrow(() -> new NotFoundException("Car not found."));
    }

    public Car hostCar(User user, HostCarRequest request) {
        String make = request.getMake() != null ? request.getMake().trim() : "";
        String model = request.getModel() != null ? request.getModel().trim() : "";
        String title = String.join(" ", make, model).trim();

        if (request.getPricePerDay() == null) {
            throw new BadRequestException("pricePerDay is required.");
        }
        if (request.getLocation() == null || request.getLocation().isBlank()) {
            throw new BadRequestException("location is required.");
        }

        Car car = Car.builder()
                .owner(user)
                .title(title)
                .images(request.getImages() != null ? request.getImages() : new ArrayList<>())
                .features(request.getFeatures() != null ? request.getFeatures() : new HashMap<>())
                .rating(ratingMap())
                .hostInfo(hostInfoMap(user))
                .build();

        return car;
    }

    public List<Car> getMyCars() {
        return carRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"));
    }

    public Car updateCar(User user, Long carId, HostCarRequest request) {
        Car car = carRepository.findById(carId)
                .orElseThrow(() -> new NotFoundException("Car not found."));

        if (!car.getOwner().getId().equals(user.getId())) {
            throw new ForbiddenException("You do not have permission to update this car.");
        }

        if (request.getMake() != null || request.getModel() != null) {
            String make = request.getMake() != null ? request.getMake().trim() : (car.getMake() != null ? car.getMake() : "");
            String model = request.getModel() != null ? request.getModel().trim() : (car.getModel() != null ? car.getModel() : "");
            car.setTitle(String.join(" ", make, model).trim());
            if (request.getMake() != null) car.setMake(make.isEmpty() ? null : make);
            if (request.getModel() != null) car.setModel(model.isEmpty() ? null : model);
        }

        if (request.getImages() != null) car.setImages(request.getImages());
        if (request.getFeatures() != null) car.setFeatures(request.getFeatures());

        return car;
    }

    public void deleteCar(User user, Long carId) {
        Car car = carRepository.findById(carId)
                .orElseThrow(() -> new NotFoundException("Car not found."));
        if (!car.getOwner().getId().equals(user.getId())) {
            throw new ForbiddenException("You do not have permission to delete this car.");
        }
        carRepository.delete(car);
    }

    public List<Booking> getPublicRentals(Long carId) {
        getCar(carId);
        List<Booking> bookings = bookingRepository.findByCarIdAndStatus(carId, "confirmed");
        return bookings.stream()
                .filter(b -> b.getStartDate() != null)
                .toList();
    }

    private static Map<String, Object> ratingMap() {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("average", 0.0);
        map.put("totalTrips", 0);
        map.put("totalReviews", 0);
        return map;
    }

    private static Map<String, Object> hostInfoMap(User user) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("name", user.getName().split(" ")[0]);
        String joinDate = user.getCreatedAt() != null ?
                user.getCreatedAt().getMonth().toString().substring(0, 1).toUpperCase() +
                        user.getCreatedAt().getMonth().toString().substring(1, 3).toLowerCase() +
                        " " + user.getCreatedAt().getYear() : "Jan 2023";
        map.put("joinDate", joinDate);
        map.put("totalTrips", 0);
        map.put("isAllStarHost", false);
        return map;
    }
}
