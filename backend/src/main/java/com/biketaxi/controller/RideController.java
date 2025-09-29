package com.biketaxi.controller;

import com.biketaxi.dto.RideDTO;
import com.biketaxi.service.RideService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/rides")
@CrossOrigin(origins = "*")
public class RideController {

    @Autowired
    private RideService rideService;
    
    @PostMapping("/book")
    public ResponseEntity<RideDTO> bookRide(@Valid @RequestBody RideDTO rideDTO) {
        try {
            RideDTO savedRide = rideService.bookRide(rideDTO);
            return ResponseEntity.status(HttpStatus.CREATED).body(savedRide);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @GetMapping("/available")
    public ResponseEntity<List<RideDTO>> getAvailableRides() {
        List<RideDTO> rides = rideService.getAvailableRides();
        return ResponseEntity.ok(rides);
    }

    @GetMapping("/pending/{driverId}")
    public ResponseEntity<List<RideDTO>> getPendingRidesForDriver(@PathVariable Long driverId) {
        List<RideDTO> rides = rideService.getPendingRidesForDriver(driverId);
        return ResponseEntity.ok(rides);
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<RideDTO> getRide(@PathVariable Long id) {
        try {
            RideDTO ride = rideService.getRideById(id);
            return ResponseEntity.ok(ride);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @GetMapping
    public ResponseEntity<List<RideDTO>> getAllRides() {
        List<RideDTO> rides = rideService.getAllRides();
        return ResponseEntity.ok(rides);
    }
    
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<RideDTO>> getRidesByUser(@PathVariable Long userId) {
        List<RideDTO> rides = rideService.getRidesByUserId(userId);
        return ResponseEntity.ok(rides);
    }
    
    @GetMapping("/driver/{driverId}")
    public ResponseEntity<List<RideDTO>> getRidesByDriver(@PathVariable Long driverId) {
        List<RideDTO> rides = rideService.getRidesByDriverId(driverId);
        return ResponseEntity.ok(rides);
    }
    
    @PutMapping("/{rideId}/accept/{driverId}")
    public ResponseEntity<RideDTO> acceptRide(@PathVariable Long rideId, @PathVariable Long driverId) {
        try {
            RideDTO ride = rideService.acceptRide(rideId, driverId);
            return ResponseEntity.ok(ride);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @PutMapping("/{rideId}/start")
    public ResponseEntity<RideDTO> startRide(@PathVariable Long rideId) {
        try {
            RideDTO ride = rideService.startRide(rideId);
            return ResponseEntity.ok(ride);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @PutMapping("/{rideId}/complete")
    public ResponseEntity<RideDTO> completeRide(@PathVariable Long rideId) {
        try {
            RideDTO ride = rideService.completeRide(rideId);
            return ResponseEntity.ok(ride);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @PutMapping("/{rideId}/cancel")
    public ResponseEntity<RideDTO> cancelRide(@PathVariable Long rideId) {
        try {
            RideDTO ride = rideService.cancelRide(rideId);
            return ResponseEntity.ok(ride);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }
}
