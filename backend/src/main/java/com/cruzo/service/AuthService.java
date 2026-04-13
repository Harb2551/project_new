package com.cruzo.service;

import com.cruzo.dto.mapper.DTOMapper;
import com.cruzo.dto.request.LoginRequest;
import com.cruzo.dto.request.RegisterRequest;
import com.cruzo.entity.User;
import com.cruzo.exception.BadRequestException;
import com.cruzo.exception.UnauthorizedException;
import com.cruzo.repository.UserRepository;
import com.cruzo.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    public Map<String, Object> signup(RegisterRequest request) {
        if (request.getEmail() == null || request.getEmail().isBlank() ||
                request.getPassword() == null || request.getPassword().isBlank() ||
                request.getName() == null || request.getName().isBlank()) {
            throw new BadRequestException("All fields are required");
        }

        String normalizedEmail = request.getEmail().trim().toLowerCase();

        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new BadRequestException("An account with this email already exists. Log in instead.");
        }

        User user = User.builder()
                .name(request.getName().trim())
                .email(normalizedEmail)
                .password(passwordEncoder.encode(request.getPassword()))
                .build();
        user = userRepository.save(user);

        String token = jwtUtil.generateToken(user.getId());

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("user", DTOMapper.toUserDTO(user));
        result.put("token", token);
        return result;
    }

    public Map<String, Object> login(LoginRequest request) {
        if (request.getEmail() == null || request.getEmail().isBlank() ||
                request.getPassword() == null || request.getPassword().isBlank()) {
            throw new UnauthorizedException("Invalid credentials");
        }

        User user = userRepository.findByEmail(request.getEmail().trim().toLowerCase())
                .orElseThrow(() -> new UnauthorizedException("Invalid credentials"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new UnauthorizedException("Invalid credentials");
        }

        String token = jwtUtil.generateToken(user.getId());

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("user", DTOMapper.toUserDTO(user));
        result.put("token", token);
        return result;
    }

    public User getUserById(Long userId) {
        return userRepository.findById(userId).orElse(null);
    }
}
