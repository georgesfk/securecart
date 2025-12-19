package com.securecart.controller;

import com.securecart.entity.User;
import com.securecart.repository.UserRepository;
import com.securecart.util.JwtUtil;
import com.securecart.util.PasswordUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtUtil jwtUtil;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> loginRequest) {
        String username = loginRequest.get("username");
        String password = loginRequest.get("password");

        Optional<User> userOpt = userRepository.findByUsername(username);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            if (PasswordUtil.hashPassword(password).equals(user.getPassword())) { // Vulnerable: weak hashing
                String token = jwtUtil.generateToken(username);
                Map<String, String> response = new HashMap<>();
                response.put("accessToken", token);
                response.put("refreshToken", token); // Vulnerable: same token for refresh
                return ResponseEntity.ok(response);
            }
        }
        return ResponseEntity.status(401).body("Invalid credentials");
    }

    @PostMapping("/refresh")
    public ResponseEntity<?> refresh(@RequestBody Map<String, String> refreshRequest) {
        String token = refreshRequest.get("refreshToken");
        String username = jwtUtil.extractUsername(token);
        if (jwtUtil.validateToken(token, username)) {
            String newToken = jwtUtil.generateToken(username);
            Map<String, String> response = new HashMap<>();
            response.put("accessToken", newToken);
            return ResponseEntity.ok(response);
        }
        return ResponseEntity.status(401).body("Invalid token");
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout() {
        // Vulnerable: no token blacklisting
        return ResponseEntity.ok("Logged out");
    }
}
