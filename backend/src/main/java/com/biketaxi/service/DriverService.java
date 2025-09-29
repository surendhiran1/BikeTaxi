package com.biketaxi.service;

import com.biketaxi.entity.Driver;
import com.biketaxi.repository.DriverRepository;
import com.biketaxi.repository.RideRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class DriverService {

    @Autowired
    private DriverRepository driverRepository;
    
    @Autowired
    private RideRepository rideRepository;
    
    public Driver createDriver(Driver driver) {
        // Check if driver already exists
        if (driverRepository.existsByEmail(driver.getEmail())) {
            throw new RuntimeException("Driver with this email already exists");
        }
        
        if (driverRepository.existsByPhone(driver.getPhone())) {
            throw new RuntimeException("Driver with this phone already exists");
        }
        
        if (driverRepository.existsByLicenseNumber(driver.getLicenseNumber())) {
            throw new RuntimeException("Driver with this license number already exists");
        }
        
        if (driverRepository.existsByVehicleNumber(driver.getVehicleNumber())) {
            throw new RuntimeException("Driver with this vehicle number already exists");
        }
        
        return driverRepository.save(driver);
    }
    
    public Driver getDriverById(Long id) {
        Optional<Driver> driverOpt = driverRepository.findById(id);
        if (driverOpt.isEmpty()) {
            throw new RuntimeException("Driver not found");
        }
        return driverOpt.get();
    }
    
    public List<Driver> getAllDrivers() {
        return driverRepository.findAll();
    }
    
    public List<Driver> getAvailableDrivers() {
        return driverRepository.findByIsAvailableTrueAndIsApprovedTrue();
    }

    public List<Driver> getAvailableDriversByBikeType(Driver.BikeType bikeType) {
        return driverRepository.findByIsAvailableTrueAndIsApprovedTrueAndBikeType(bikeType);
    }

    public List<Driver> getPendingDrivers() {
        return driverRepository.findByIsApprovedFalse();
    }
    
    public Driver updateDriver(Long id, Driver driver) {
        Optional<Driver> existingDriverOpt = driverRepository.findById(id);
        if (existingDriverOpt.isEmpty()) {
            throw new RuntimeException("Driver not found");
        }
        
        Driver existingDriver = existingDriverOpt.get();
        
        // Check if email is being changed and if it's already taken
        if (!existingDriver.getEmail().equals(driver.getEmail()) && 
            driverRepository.existsByEmail(driver.getEmail())) {
            throw new RuntimeException("Email already exists");
        }
        
        // Check if phone is being changed and if it's already taken
        if (!existingDriver.getPhone().equals(driver.getPhone()) && 
            driverRepository.existsByPhone(driver.getPhone())) {
            throw new RuntimeException("Phone already exists");
        }
        
        // Check if license number is being changed and if it's already taken
        if (!existingDriver.getLicenseNumber().equals(driver.getLicenseNumber()) && 
            driverRepository.existsByLicenseNumber(driver.getLicenseNumber())) {
            throw new RuntimeException("License number already exists");
        }
        
        // Check if vehicle number is being changed and if it's already taken
        if (!existingDriver.getVehicleNumber().equals(driver.getVehicleNumber()) && 
            driverRepository.existsByVehicleNumber(driver.getVehicleNumber())) {
            throw new RuntimeException("Vehicle number already exists");
        }
        
        driver.setId(id);
        return driverRepository.save(driver);
    }
    
    public void deleteDriver(Long id) {
        if (!driverRepository.existsById(id)) {
            throw new RuntimeException("Driver not found");
        }
        driverRepository.deleteById(id);
    }
    
    public Driver approveDriver(Long id) {
        Optional<Driver> driverOpt = driverRepository.findById(id);
        if (driverOpt.isEmpty()) {
            throw new RuntimeException("Driver not found");
        }
        
        Driver driver = driverOpt.get();
        driver.setIsApproved(true);
        return driverRepository.save(driver);
    }
    
    public Driver blockDriver(Long id) {
        Optional<Driver> driverOpt = driverRepository.findById(id);
        if (driverOpt.isEmpty()) {
            throw new RuntimeException("Driver not found");
        }
        
        Driver driver = driverOpt.get();
        driver.setIsAvailable(false);
        return driverRepository.save(driver);
    }
    
    public Driver unblockDriver(Long id) {
        Optional<Driver> driverOpt = driverRepository.findById(id);
        if (driverOpt.isEmpty()) {
            throw new RuntimeException("Driver not found");
        }
        
        Driver driver = driverOpt.get();
        driver.setIsAvailable(true);
        return driverRepository.save(driver);
    }
    
    public Driver updateDriverLocation(Long id, Double latitude, Double longitude) {
        Optional<Driver> driverOpt = driverRepository.findById(id);
        if (driverOpt.isEmpty()) {
            throw new RuntimeException("Driver not found");
        }
        
        Driver driver = driverOpt.get();
        // Note: You would need to add latitude and longitude fields to the Driver entity
        // driver.setLatitude(latitude);
        // driver.setLongitude(longitude);
        
        return driverRepository.save(driver);
    }
    
    public List<Driver> getTopRatedDrivers() {
        return driverRepository.findAvailableDriversOrderedByRating();
    }
    
    public Long getApprovedDriverCount() {
        return driverRepository.countApprovedDrivers();
    }
    
    public Double getAverageDriverRating() {
        return driverRepository.getAverageDriverRating();
    }
    
    public Double getDriverTotalEarnings(Long driverId) {
        Double earnings = rideRepository.getDriverEarnings(driverId);
        return earnings != null ? earnings : 0.0;
    }
    
    public Long getDriverCompletedRides(Long driverId) {
        Long count = rideRepository.countDriverCompletedRides(driverId);
        return count != null ? count : 0L;
    }
    
    public Driver updateDriverAvailability(Long id, Boolean isAvailable) {
        Optional<Driver> driverOpt = driverRepository.findById(id);
        if (driverOpt.isEmpty()) {
            throw new RuntimeException("Driver not found");
        }
        
        Driver driver = driverOpt.get();
        driver.setIsAvailable(isAvailable);
        return driverRepository.save(driver);
    }
    
    public Driver approveDriverDocuments(Long id) {
        Optional<Driver> driverOpt = driverRepository.findById(id);
        if (driverOpt.isEmpty()) {
            throw new RuntimeException("Driver not found");
        }
        
        Driver driver = driverOpt.get();
        driver.setDocumentStatus("APPROVED");
        driver.setIsApproved(true);
        driver.setIsAvailable(true);
        driver.setRejectionReason(null);
        return driverRepository.save(driver);
    }
    
    public Driver rejectDriverDocuments(Long id, String rejectionReason) {
        Optional<Driver> driverOpt = driverRepository.findById(id);
        if (driverOpt.isEmpty()) {
            throw new RuntimeException("Driver not found");
        }
        
        Driver driver = driverOpt.get();
        driver.setDocumentStatus("REJECTED");
        driver.setIsApproved(false);
        driver.setIsAvailable(false);
        driver.setRejectionReason(rejectionReason);
        return driverRepository.save(driver);
    }

    public Driver approveBikePhoto(Long id) {
        Optional<Driver> driverOpt = driverRepository.findById(id);
        if (driverOpt.isEmpty()) {
            throw new RuntimeException("Driver not found");
        }
        
        Driver driver = driverOpt.get();
        if (!"PENDING_REVIEW".equals(driver.getBikePhotoStatus())) {
            throw new RuntimeException("Bike photo is not pending review");
        }
        
        driver.setBikePhotoStatus("VERIFIED");
        return driverRepository.save(driver);
    }

    public Driver rejectBikePhoto(Long id, String rejectionReason) {
        Optional<Driver> driverOpt = driverRepository.findById(id);
        if (driverOpt.isEmpty()) {
            throw new RuntimeException("Driver not found");
        }
        
        Driver driver = driverOpt.get();
        if (!"PENDING_REVIEW".equals(driver.getBikePhotoStatus())) {
            throw new RuntimeException("Bike photo is not pending review");
        }
        
        driver.setBikePhotoStatus("REJECTED");
        driver.setRejectionReason(rejectionReason); // Reuse rejection reason field or add new
        return driverRepository.save(driver);
    }
    
    public List<Driver> getDriversWithPendingBikePhotos() {
        return driverRepository.findByBikePhotoStatus("PENDING_REVIEW");
    }
    
    public List<Driver> getDriversWithPendingDocuments() {
        return driverRepository.findByDocumentStatus("PENDING");
    }
}
