package com.biketaxi.service;

import com.biketaxi.dto.AuthRequest;
import com.biketaxi.dto.AuthResponse;
import com.biketaxi.dto.UserDTO;
import com.biketaxi.dto.DriverDTO;
import com.biketaxi.entity.User;
import com.biketaxi.entity.Driver;
import com.biketaxi.exception.DuplicateEmailException;
import com.biketaxi.exception.InvalidCredentialsException;
import com.biketaxi.repository.UserRepository;
import com.biketaxi.repository.DriverRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.Optional;

@Service
@Transactional
public class AuthService {

    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private DriverRepository driverRepository;

    @Autowired
    private BCryptPasswordEncoder passwordEncoder;

    public AuthResponse login(AuthRequest authRequest) {
        // Try to find user first
        Optional<User> userOpt = userRepository.findByEmail(authRequest.getEmail());
        if (userOpt.isPresent() && passwordEncoder.matches(authRequest.getPassword(), userOpt.get().getPassword())) {
            User user = userOpt.get();
            return new AuthResponse(user.getId(), user.getFirstName(), user.getLastName(), user.getEmail(), user.getRole(), false);
        }
        
        // Try to find driver
        Optional<Driver> driverOpt = driverRepository.findByEmail(authRequest.getEmail());
        if (driverOpt.isPresent()) {
            Driver driver = driverOpt.get();
            String storedPassword = driver.getPassword();
            boolean passwordMatches = storedPassword != null && passwordEncoder.matches(authRequest.getPassword(), storedPassword);
            if (passwordMatches) {
                // Check if driver is approved
                if (!driver.getIsApproved()) {
                    String message = "PENDING".equals(driver.getDocumentStatus()) ?
                        "Your driver application is under review. Please wait for admin approval." :
                        "REJECTED".equals(driver.getDocumentStatus()) ?
                            "Your driver application was rejected. Reason: " + driver.getRejectionReason() :
                            "Your driver application is pending approval.";
                    throw new RuntimeException(message);
                }

                return new AuthResponse(driver.getId(), driver.getFirstName(), driver.getLastName(), driver.getEmail(), "DRIVER", driver.getIsAvailable());
            }
        }
        
        throw new InvalidCredentialsException("Invalid credentials");
    }

    public UserDTO signup(UserDTO userDTO) {
        // Check if email already exists in users or drivers
        if (userRepository.findByEmail(userDTO.getEmail()).isPresent() || 
            driverRepository.findByEmail(userDTO.getEmail()).isPresent()) {
            throw new DuplicateEmailException(userDTO.getEmail());
        }
        
        if ("DRIVER".equalsIgnoreCase(userDTO.getRole()) || "driver".equalsIgnoreCase(userDTO.getRole())) {
            throw new RuntimeException("Driver signup requires additional fields. Please use driver signup endpoint.");
        }
        
        User user = new User();
        user.setFirstName(userDTO.getFirstName());
        user.setLastName(userDTO.getLastName());
        user.setEmail(userDTO.getEmail());
        user.setPhone(userDTO.getPhone());
        user.setPassword(passwordEncoder.encode(userDTO.getPassword()));
        user.setRole(userDTO.getRole() != null ? userDTO.getRole().toUpperCase() : "USER");
        User savedUser = userRepository.save(user);
        return convertToDTO(savedUser);
    }
    
    public DriverDTO signupDriver(DriverDTO driverDTO) {
        // Check if email already exists in users or drivers
        if (userRepository.findByEmail(driverDTO.getEmail()).isPresent() || 
            driverRepository.findByEmail(driverDTO.getEmail()).isPresent()) {
            throw new DuplicateEmailException(driverDTO.getEmail());
        }
        
        // Check if phone already exists
        if (driverRepository.findByPhone(driverDTO.getPhone()).isPresent()) {
            throw new RuntimeException("Phone number already exists");
        }
        
        // Check if license number already exists
        if (driverRepository.findByLicenseNumber(driverDTO.getLicenseNumber()).isPresent()) {
            throw new RuntimeException("License number already exists");
        }
        
        // Check if vehicle number already exists
        if (driverRepository.findByVehicleNumber(driverDTO.getVehicleNumber()).isPresent()) {
            throw new RuntimeException("Vehicle number already exists");
        }
        
        Driver driver = new Driver();
        driver.setFirstName(driverDTO.getFirstName());
        driver.setLastName(driverDTO.getLastName());
        driver.setEmail(driverDTO.getEmail());
        driver.setPhone(driverDTO.getPhone());
        driver.setPassword(passwordEncoder.encode(driverDTO.getPassword()));
        driver.setLicenseNumber(driverDTO.getLicenseNumber());
        driver.setVehicleNumber(driverDTO.getVehicleNumber());
        driver.setIsAvailable(false); // Not available until approved
        driver.setIsApproved(false); // Requires admin approval
        driver.setLicenseDocumentPath(driverDTO.getLicenseDocumentPath());
        driver.setRcDocumentPath(driverDTO.getRcDocumentPath());
        driver.setInsuranceDocumentPath(driverDTO.getInsuranceDocumentPath());
        driver.setProfilePhotoPath(driverDTO.getProfilePhotoPath());
        driver.setDocumentStatus("PENDING");
        
        Driver savedDriver = driverRepository.save(driver);
        return convertDriverToDTO(savedDriver);
    }

    private UserDTO convertToDTO(User user) {
        UserDTO dto = new UserDTO();
        dto.setId(user.getId());
        dto.setFirstName(user.getFirstName());
        dto.setLastName(user.getLastName());
        dto.setEmail(user.getEmail());
        dto.setPhone(user.getPhone());
        dto.setRole(user.getRole());
        return dto;
    }
    
    private DriverDTO convertDriverToDTO(Driver driver) {
        DriverDTO dto = new DriverDTO();
        dto.setId(driver.getId());
        dto.setFirstName(driver.getFirstName());
        dto.setLastName(driver.getLastName());
        dto.setEmail(driver.getEmail());
        dto.setPhone(driver.getPhone());
        dto.setLicenseNumber(driver.getLicenseNumber());
        dto.setVehicleNumber(driver.getVehicleNumber());
        dto.setIsAvailable(driver.getIsAvailable());
        dto.setIsApproved(driver.getIsApproved());
        dto.setRating(driver.getRating());
        dto.setTotalRides(driver.getTotalRides());
        dto.setBikePhotoUrl(driver.getBikePhotoUrl());
        dto.setBikePhotoStatus(driver.getBikePhotoStatus());
        dto.setCreatedAt(driver.getCreatedAt());
        dto.setUpdatedAt(driver.getUpdatedAt());
        return dto;
    }
}
