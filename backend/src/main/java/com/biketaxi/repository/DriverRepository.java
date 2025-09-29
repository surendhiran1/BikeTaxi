package com.biketaxi.repository;

import com.biketaxi.entity.Driver;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface DriverRepository extends JpaRepository<Driver, Long> {
    
    Optional<Driver> findByEmail(String email);
    
    Optional<Driver> findByPhone(String phone);
    
    Optional<Driver> findByLicenseNumber(String licenseNumber);
    
    Optional<Driver> findByVehicleNumber(String vehicleNumber);
    
    boolean existsByEmail(String email);
    
    boolean existsByPhone(String phone);
    
    boolean existsByLicenseNumber(String licenseNumber);
    
    boolean existsByVehicleNumber(String vehicleNumber);
    
    List<Driver> findByIsAvailableTrueAndIsApprovedTrue();

    List<Driver> findByIsAvailableTrueAndIsApprovedTrueAndBikeType(Driver.BikeType bikeType);

    List<Driver> findByIsApprovedFalse();
    
    @Query("SELECT d FROM Driver d WHERE d.isAvailable = true AND d.isApproved = true ORDER BY d.rating DESC")
    List<Driver> findAvailableDriversOrderedByRating();
    
    @Query("SELECT COUNT(d) FROM Driver d WHERE d.isApproved = true")
    Long countApprovedDrivers();
    
    @Query("SELECT AVG(d.rating) FROM Driver d WHERE d.rating > 0")
    Double getAverageDriverRating();
    
    List<Driver> findByDocumentStatus(String documentStatus);

    List<Driver> findByBikePhotoStatus(String bikePhotoStatus);
}
