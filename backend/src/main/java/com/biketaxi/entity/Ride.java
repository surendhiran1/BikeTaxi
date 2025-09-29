package com.biketaxi.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.time.LocalDateTime;

@Entity
@Table(name = "rides")
public class Ride {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @NotNull
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "driver_id")
    private Driver driver;
    
    @NotBlank
    @Column(name = "pickup_location")
    private String pickupLocation;
    
    @NotBlank
    @Column(name = "drop_location")
    private String dropLocation;
    
    @Positive
    private Double distance; // in kilometers
    
    @Positive
    private Double fare;

    @Enumerated(EnumType.STRING)
    @Column(name = "bike_type")
    private Driver.BikeType bikeType = Driver.BikeType.STANDARD;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "status")
    private RideStatus status = RideStatus.REQUESTED;
    
    @Column(name = "requested_at")
    private LocalDateTime requestedAt;
    
    @Column(name = "accepted_at")
    private LocalDateTime acceptedAt;
    
    @Column(name = "started_at")
    private LocalDateTime startedAt;
    
    @Column(name = "completed_at")
    private LocalDateTime completedAt;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    public enum RideStatus {
        REQUESTED,
        ACCEPTED,
        ONGOING,
        COMPLETED,
        CANCELLED
    }
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        requestedAt = LocalDateTime.now();
    }
    
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
    
    // Constructors
    public Ride() {}
    
    public Ride(User user, String pickupLocation, String dropLocation, Double distance, Double fare) {
        this.user = user;
        this.pickupLocation = pickupLocation;
        this.dropLocation = dropLocation;
        this.distance = distance;
        this.fare = fare;
    }
    
    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    
    public Driver getDriver() { return driver; }
    public void setDriver(Driver driver) { this.driver = driver; }
    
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

    public RideStatus getStatus() { return status; }
    public void setStatus(RideStatus status) { this.status = status; }
    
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
    
    // Business methods
    public void acceptRide() {
        this.status = RideStatus.ACCEPTED;
        this.acceptedAt = LocalDateTime.now();
        if (driver != null) {
            driver.setIsAvailable(false);
            driver.incrementTotalRides();
        }
    }
    
    public void startRide() {
        this.status = RideStatus.ONGOING;
        this.startedAt = LocalDateTime.now();
    }
    
    public void completeRide() {
        this.status = RideStatus.COMPLETED;
        this.completedAt = LocalDateTime.now();
        if (driver != null) {
            driver.setIsAvailable(true);
        }
    }
    
    public void cancelRide() {
        this.status = RideStatus.CANCELLED;
        if (driver != null) {
            driver.setIsAvailable(true);
        }
    }
    
    public boolean isActive() {
        return status == RideStatus.REQUESTED || status == RideStatus.ACCEPTED || status == RideStatus.ONGOING;
    }
}
