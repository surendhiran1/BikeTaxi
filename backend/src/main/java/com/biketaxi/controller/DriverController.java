package com.biketaxi.controller;

import com.biketaxi.entity.Driver;
import com.biketaxi.service.DriverService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/drivers")
@CrossOrigin(origins = "*")
public class DriverController {

    @Autowired
    private DriverService driverService;
    
    @PostMapping
    public ResponseEntity<Driver> createDriver(@Valid @RequestBody Driver driver) {
        try {
            Driver savedDriver = driverService.createDriver(driver);
            return ResponseEntity.status(HttpStatus.CREATED).body(savedDriver);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Driver> getDriver(@PathVariable Long id) {
        try {
            Driver driver = driverService.getDriverById(id);
            return ResponseEntity.ok(driver);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @GetMapping
    public ResponseEntity<List<Driver>> getAllDrivers() {
        List<Driver> drivers = driverService.getAllDrivers();
        return ResponseEntity.ok(drivers);
    }
    
    @GetMapping("/available")
    public ResponseEntity<List<Driver>> getAvailableDrivers() {
        List<Driver> drivers = driverService.getAvailableDrivers();
        return ResponseEntity.ok(drivers);
    }

    @GetMapping("/available/{bikeType}")
    public ResponseEntity<List<Driver>> getAvailableDriversByBikeType(@PathVariable Driver.BikeType bikeType) {
        List<Driver> drivers = driverService.getAvailableDriversByBikeType(bikeType);
        return ResponseEntity.ok(drivers);
    }

    @GetMapping("/pending")
    public ResponseEntity<List<Driver>> getPendingDrivers() {
        List<Driver> drivers = driverService.getPendingDrivers();
        return ResponseEntity.ok(drivers);
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Driver> updateDriver(@PathVariable Long id, @Valid @RequestBody Driver driver) {
        try {
            Driver updatedDriver = driverService.updateDriver(id, driver);
            return ResponseEntity.ok(updatedDriver);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDriver(@PathVariable Long id) {
        try {
            driverService.deleteDriver(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @PutMapping("/{id}/approve")
    public ResponseEntity<Driver> approveDriver(@PathVariable Long id) {
        try {
            Driver driver = driverService.approveDriver(id);
            return ResponseEntity.ok(driver);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @PutMapping("/{id}/block")
    public ResponseEntity<Driver> blockDriver(@PathVariable Long id) {
        try {
            Driver driver = driverService.blockDriver(id);
            return ResponseEntity.ok(driver);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @PutMapping("/{id}/unblock")
    public ResponseEntity<Driver> unblockDriver(@PathVariable Long id) {
        try {
            Driver driver = driverService.unblockDriver(id);
            return ResponseEntity.ok(driver);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @GetMapping("/assigned-rides/{driverId}")
    public ResponseEntity<List<Driver>> getAssignedRides(@PathVariable Long driverId) {
        try {
            // This would return the driver's assigned rides
            // For now, just return the driver info
            Driver driver = driverService.getDriverById(driverId);
            return ResponseEntity.ok(List.of(driver));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @GetMapping("/top-rated")
    public ResponseEntity<List<Driver>> getTopRatedDrivers() {
        List<Driver> drivers = driverService.getTopRatedDrivers();
        return ResponseEntity.ok(drivers);
    }
    
    @GetMapping("/stats/approved-count")
    public ResponseEntity<Long> getApprovedDriverCount() {
        Long count = driverService.getApprovedDriverCount();
        return ResponseEntity.ok(count);
    }
    
    @GetMapping("/stats/average-rating")
    public ResponseEntity<Double> getAverageDriverRating() {
        Double rating = driverService.getAverageDriverRating();
        return ResponseEntity.ok(rating);
    }
    
    @GetMapping("/{id}/stats")
    public ResponseEntity<Object> getDriverStats(@PathVariable Long id) {
        try {
            Driver driver = driverService.getDriverById(id);
            Double totalEarnings = driverService.getDriverTotalEarnings(id);
            Long completedRides = driverService.getDriverCompletedRides(id);
            
            return ResponseEntity.ok(java.util.Map.of(
                "driver", driver,
                "totalEarnings", totalEarnings,
                "completedRides", completedRides,
                "totalRides", driver.getTotalRides()
            ));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @PutMapping("/{id}/availability")
    public ResponseEntity<Driver> updateDriverAvailability(@PathVariable Long id, @RequestBody java.util.Map<String, Boolean> request) {
        try {
            Boolean isAvailable = request.get("isAvailable");
            Driver driver = driverService.updateDriverAvailability(id, isAvailable);
            return ResponseEntity.ok(driver);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @GetMapping("/pending-documents")
    public ResponseEntity<List<Driver>> getDriversWithPendingDocuments() {
        List<Driver> drivers = driverService.getDriversWithPendingDocuments();
        return ResponseEntity.ok(drivers);
    }
    
    @PutMapping("/{id}/approve-documents")
    public ResponseEntity<Driver> approveDriverDocuments(@PathVariable Long id) {
        try {
            Driver driver = driverService.approveDriverDocuments(id);
            return ResponseEntity.ok(driver);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @PutMapping("/{id}/reject-documents")
    public ResponseEntity<Driver> rejectDriverDocuments(@PathVariable Long id, @RequestBody java.util.Map<String, String> request) {
        try {
            String rejectionReason = request.get("rejectionReason");
            Driver driver = driverService.rejectDriverDocuments(id, rejectionReason);
            return ResponseEntity.ok(driver);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PutMapping("/{id}/approve-bike-photo")
    public ResponseEntity<Driver> approveBikePhoto(@PathVariable Long id) {
        try {
            Driver driver = driverService.approveBikePhoto(id);
            return ResponseEntity.ok(driver);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PutMapping("/{id}/reject-bike-photo")
    public ResponseEntity<Driver> rejectBikePhoto(@PathVariable Long id, @RequestBody java.util.Map<String, String> request) {
        try {
            String rejectionReason = request.get("rejectionReason");
            Driver driver = driverService.rejectBikePhoto(id, rejectionReason);
            return ResponseEntity.ok(driver);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }
}
