package com.biketaxi.controller;

import com.biketaxi.dto.AuthRequest;
import com.biketaxi.dto.AuthResponse;
import com.biketaxi.dto.UserDTO;
import com.biketaxi.dto.DriverDTO;
import com.biketaxi.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody AuthRequest authRequest) {
        AuthResponse response = authService.login(authRequest);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/signup")
    public ResponseEntity<UserDTO> signup(@Valid @RequestBody UserDTO userDTO) {
        UserDTO savedUser = authService.signup(userDTO);
        return ResponseEntity.status(201).body(savedUser);
    }
    
    @PostMapping("/signup/driver")
    public ResponseEntity<DriverDTO> signupDriver(@Valid @RequestBody DriverDTO driverDTO) {
        DriverDTO savedDriver = authService.signupDriver(driverDTO);
        return ResponseEntity.status(201).body(savedDriver);
    }
}
