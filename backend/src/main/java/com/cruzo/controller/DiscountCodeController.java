package com.cruzo.controller;

import com.cruzo.dto.request.ValidateCodeRequest;
import com.cruzo.dto.response.ApiResponse;
import com.cruzo.dto.response.DiscountCodeListItemDTO;
import com.cruzo.entity.User;
import com.cruzo.service.DiscountCodeService;
import com.cruzo.util.DateUtils;
import com.cruzo.util.SecurityUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/discount-codes")
public class DiscountCodeController {

    @Autowired
    private DiscountCodeService discountCodeService;

    @PostMapping("/validate")
    public ResponseEntity<?> validateCode(@RequestBody ValidateCodeRequest request) {
        String code = request.getCode() != null ? request.getCode().trim().toUpperCase() : "";
        if (code.isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Code is required."));
        }

        Integer bookingDays = null;
        if (request.getStartDate() != null && request.getEndDate() != null &&
                !request.getStartDate().isBlank() && !request.getEndDate().isBlank()) {
            bookingDays = DateUtils.calculateRentalDuration(
                    DateUtils.parseDateString(request.getStartDate()),
                    DateUtils.parseDateString(request.getEndDate()));
        }

        discountCodeService.checkCode(code, null, bookingDays);
        return ResponseEntity.ok(ApiResponse.success());
    }

    @GetMapping({"", "/"})
    public ResponseEntity<?> listCodes(
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate) {
        User user = SecurityUtils.getCurrentUser();

        Integer bookingDays = null;
        if (startDate != null && endDate != null && !startDate.isBlank() && !endDate.isBlank()) {
            bookingDays = DateUtils.calculateRentalDuration(
                    DateUtils.parseDateString(startDate),
                    DateUtils.parseDateString(endDate));
        }

        List<DiscountCodeListItemDTO> codes = discountCodeService.getAllDiscountCodes(user, bookingDays);
        return ResponseEntity.ok(ApiResponse.success(codes));
    }
}
