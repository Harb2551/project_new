package com.cruzo.controller;

import com.cruzo.dto.mapper.DTOMapper;
import com.cruzo.dto.request.LoginRequest;
import com.cruzo.dto.request.RegisterRequest;
import com.cruzo.dto.response.ApiResponse;
import com.cruzo.entity.User;
import com.cruzo.service.AuthService;
import com.cruzo.util.SecurityUtils;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/signup")
    public ResponseEntity<?> signup(@RequestBody RegisterRequest request,
                                    HttpServletResponse httpResponse) {
        Map<String, Object> result = authService.signup(request);
        String token = (String) result.get("token");
        addTokenCookie(httpResponse, token);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.successAuth("User registered successfully", result.get("user"), token));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request,
                                   HttpServletResponse httpResponse) {
        Map<String, Object> result = authService.login(request);
        String token = (String) result.get("token");
        addTokenCookie(httpResponse, token);
        return ResponseEntity.ok(ApiResponse.successAuth("Login successful", result.get("user"), token));
    }

    @GetMapping("/me")
    public ResponseEntity<?> me() {
        User user = SecurityUtils.getCurrentUser();
        return ResponseEntity.ok(ApiResponse.success(user != null ? DTOMapper.toUserDTO(user) : null));
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpServletResponse httpResponse) {
        Cookie cookie = new Cookie("access_token", "");
        cookie.setMaxAge(0);
        cookie.setPath("/");
        httpResponse.addCookie(cookie);
        return ResponseEntity.ok(ApiResponse.successMessage("Logged out successfully"));
    }

    private void addTokenCookie(HttpServletResponse response, String token) {
        Cookie cookie = new Cookie("access_token", token);
        cookie.setHttpOnly(true);
        cookie.setSecure(true);
        cookie.setPath("/");
        cookie.setMaxAge(3600);
        response.addCookie(cookie);
        response.setHeader("Set-Cookie",
                String.format("access_token=%s; Path=/; Max-Age=3600; HttpOnly; Secure; SameSite=Lax", token));
    }
}
