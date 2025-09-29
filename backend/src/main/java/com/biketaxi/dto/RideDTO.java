package com.biketaxi.dto;

import com.biketaxi.entity.Driver;
import com.biketaxi.entity.Ride;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.time.LocalDateTime;

public class RideDTO {
    private Long id;
    
    @NotNull
    private Long userId;
    
    private Long driverId;
    
    @NotBlank
    private String pickupLocation;
    
    @NotBlank
    private String dropLocation;
    
    @Positive
    private Double distance;
    
    @Positive
    private Double fare;

    private Driver.BikeType bikeType = Driver.BikeType.STANDARD;

    private Ride.RideStatus status;
    
    private LocalDateTime requestedAt;
    
    private LocalDateTime acceptedAt;
    
    private LocalDateTime startedAt;
    
    private LocalDateTime completedAt;
    
    private LocalDateTime createdAt;
    
    private LocalDateTime updatedAt;
    
    // Constructors
    public RideDTO() {}
    
    public RideDTO(Long userId, String pickupLocation, String dropLocation, Double distance, Double fare) {
        this.userId = userId;
        this.pickupLocation = pickupLocation;
        this.dropLocation = dropLocation;
        this.distance = distance;
        this.fare = fare;
        this.status = Ride.RideStatus.REQUESTED;
    }
    
    // Convert from Entity
    public static RideDTO fromEntity(Ride ride) {
        RideDTO dto = new RideDTO();
        dto.setId(ride.getId());
        dto.setUserId(ride.getUser().getId());
        if (ride.getDriver() != null) {
            dto.setDriverId(ride.getDriver().getId());
        }
        dto.setPickupLocation(ride.getPickupLocation());
        dto.setDropLocation(ride.getDropLocation());
        dto.setDistance(ride.getDistance());
        dto.setFare(ride.getFare());
        dto.setBikeType(ride.getBikeType());
        dto.setStatus(ride.getStatus());
        dto.setRequestedAt(ride.getRequestedAt());
        dto.setAcceptedAt(ride.getAcceptedAt());
        dto.setStartedAt(ride.getStartedAt());
        dto.setCompletedAt(ride.getCompletedAt());
        dto.setCreatedAt(ride.getCreatedAt());
        dto.setUpdatedAt(ride.getUpdatedAt());
        return dto;
    }
    
    // Convert to Entity (requires User and Driver to be set separately)
    public Ride toEntity() {
        Ride ride = new Ride();
        ride.setId(id);
        // user and driver set in service
        ride.setPickupLocation(pickupLocation);
        ride.setDropLocation(dropLocation);
        ride.setDistance(distance);
        ride.setFare(fare);
        ride.setBikeType(bikeType);
        ride.setStatus(status != null ? status : Ride.RideStatus.REQUESTED);
        ride.setRequestedAt(requestedAt);
        ride.setAcceptedAt(acceptedAt);
        ride.setStartedAt(startedAt);
        ride.setCompletedAt(completedAt);
        ride.setCreatedAt(createdAt);
        ride.setUpdatedAt(updatedAt);
        return ride;
    }
    
    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    
    public Long getDriverId() { return driverId; }
    public void setDriverId(Long driverId) { this.driverId = driverId; }
    
    public String getPickupLocation() { return pickupLocation; }
    public void setPickupLocation(String pickupLocation) { this.pickupLocation = pickupLocation; }
    
    public String getDropLocation() { return dropLocation; }
    public void setDropLocation(String dropLocation) { this.dropLocation = dropLocation; }
    
    public Double getDistance() { return distance; }
    public void setDistance(Double distance) { this.distance = distance; }
    
    public Double getFare() { return fare; }
    public void setFare(Double fare) { this.fare = fare; }

    public Driver.BikeType getBikeType() { return bikeType; }
    public void setBikeType(Driver.BikeType bikeType) { this.bikeType = bikeType; }

    public Ride.RideStatus getStatus() { return status; }
    public void setStatus(Ride.RideStatus status) { this.status = status; }
    
    public LocalDateTime getRequestedAt() { return requestedAt; }
    public void setRequestedAt(LocalDateTime requestedAt) { this.requestedAt = requestedAt; }
    
    public LocalDateTime getAcceptedAt() { return acceptedAt; }
    public void setAcceptedAt(LocalDateTime acceptedAt) { this.acceptedAt = acceptedAt; }
    
    public LocalDateTime getStartedAt() { return startedAt; }
    public void setStartedAt(LocalDateTime startedAt) { this.startedAt = startedAt; }
    
    public LocalDateTime getCompletedAt() { return completedAt; }
    public void setCompletedAt(LocalDateTime completedAt) { this.completedAt = completedAt; }
    
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
