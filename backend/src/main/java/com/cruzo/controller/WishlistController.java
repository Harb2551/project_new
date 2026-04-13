package com.cruzo.controller;

import com.cruzo.dto.mapper.DTOMapper;
import com.cruzo.dto.response.ApiResponse;
import com.cruzo.dto.response.WishlistDTO;
import com.cruzo.dto.response.WishlistStatusDTO;
import com.cruzo.entity.User;
import com.cruzo.service.WishlistService;
import com.cruzo.util.SecurityUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/wishlist")
public class WishlistController {

    @Autowired
    private WishlistService wishlistService;

    @GetMapping({"", "/"})
    public ResponseEntity<?> getWishlist() {
        User user = SecurityUtils.getCurrentUser();
        List<WishlistDTO> data = wishlistService.getWishlist(user)
                .stream().map(DTOMapper::toWishlistDTO).toList();
        return ResponseEntity.ok(ApiResponse.success(data));
    }

    @PostMapping("/{carId}")
    public ResponseEntity<?> toggleWishlist(@PathVariable Long carId) {
        User user = SecurityUtils.getCurrentUser();
        wishlistService.toggleWishlistItem(user, carId);
        return ResponseEntity.ok(ApiResponse.success());
    }

    @DeleteMapping("/{carId}")
    public ResponseEntity<?> removeFromWishlist(@PathVariable Long carId) {
        User user = SecurityUtils.getCurrentUser();
        wishlistService.removeFromWishlist(user, carId);
        return ResponseEntity.ok(ApiResponse.success());
    }

    @GetMapping("/{carId}/status")
    public ResponseEntity<?> checkStatus(@PathVariable Long carId) {
        User user = SecurityUtils.getCurrentUser();
        boolean isInWishlist = wishlistService.checkWishlistStatus(user, carId);
        WishlistStatusDTO statusData = WishlistStatusDTO.builder()
                .isInWishlist(isInWishlist)
                .carId(carId)
                .build();
        return ResponseEntity.ok(ApiResponse.success(statusData));
    }
}
