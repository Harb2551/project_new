package com.cruzo.controller;

import com.cruzo.dto.mapper.DTOMapper;
import com.cruzo.dto.request.HostCarRequest;
import com.cruzo.dto.response.ApiResponse;
import com.cruzo.dto.response.CarDTO;
import com.cruzo.dto.response.RentalDTO;
import com.cruzo.entity.User;
import com.cruzo.service.CarService;
import com.cruzo.util.SecurityUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cars")
public class CarController {

    @Autowired
    private CarService carService;

    @GetMapping({"", "/"})
    public ResponseEntity<?> getCars(
            @RequestParam(required = false) String location,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate) {
        List<CarDTO> data = carService.searchCars(location, startDate, endDate)
                .stream().map(DTOMapper::toCarDTO).toList();
        return ResponseEntity.ok(ApiResponse.successWithCount(data));
    }

    @PostMapping("/host")
    public ResponseEntity<?> hostCar(@RequestBody HostCarRequest request) {
        return ResponseEntity.ok(ApiResponse.success());
    }

    @GetMapping("/my-cars")
    public ResponseEntity<?> getMyCars() {
        List<CarDTO> data = carService.getMyCars()
                .stream().map(DTOMapper::toCarDTO).toList();
        return ResponseEntity.ok(ApiResponse.successWithCount(data));
    }

    @GetMapping("/{carId}")
    public ResponseEntity<?> getCarDetail(@PathVariable Long carId) {
        return ResponseEntity.ok(ApiResponse.success(DTOMapper.toCarDTO(carService.getCar(carId))));
    }

    @PutMapping("/{carId}")
    public ResponseEntity<?> updateCar(@PathVariable Long carId,
                                       @RequestBody HostCarRequest request) {
        return ResponseEntity.ok(ApiResponse.success());
    }

    @DeleteMapping("/{carId}")
    public ResponseEntity<?> deleteCar(@PathVariable Long carId) {
        User user = SecurityUtils.getCurrentUser();
        carService.deleteCar(user, carId);
        return ResponseEntity.ok(ApiResponse.successMessage("Car deleted."));
    }

    @GetMapping("/{carId}/rentals")
    public ResponseEntity<?> getCarRentals(@PathVariable Long carId) {
        List<RentalDTO> data = carService.getPublicRentals(carId)
                .stream().map(DTOMapper::toRentalDTO).toList();
        return ResponseEntity.ok(ApiResponse.successWithCount(data));
    }
}
