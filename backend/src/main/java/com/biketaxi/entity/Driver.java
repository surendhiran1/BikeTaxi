package com.biketaxi.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;

@Entity
@Table(name = "drivers")
public class Driver {

    public enum BikeType {
        STANDARD,
        PREMIUM,
        LUXURY
    }
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @NotBlank
    @Size(max = 50)
    @Column(name = "first_name")
    private String firstName;
    
    @NotBlank
    @Size(max = 50)
    @Column(name = "last_name")
    private String lastName;
    
    @NotBlank
    @Email
    @Column(unique = true)
    private String email;
    
    @NotBlank
    @Size(min = 10, max = 15)
    private String phone;
    
    @NotBlank
    @Size(min = 6)
    private String password;
    
    @NotBlank
    @Size(max = 20)
    @Column(name = "license_number", unique = true)
    private String licenseNumber;
    
    @NotBlank
    @Size(max = 20)
    @Column(name = "vehicle_number", unique = true)
    private String vehicleNumber;

    @Enumerated(EnumType.STRING)
    @Column(name = "bike_type")
    private BikeType bikeType = BikeType.STANDARD;
    
    @Column(name = "is_available")
    private Boolean isAvailable = true;
    
    @Column(name = "is_approved")
    private Boolean isApproved = false;
    
    @Column(name = "rating")
    private Double rating = 0.0;
    
    @Column(name = "total_rides")
    private Integer totalRides = 0;
    
    @Column(name = "license_document_path")
    private String licenseDocumentPath;
    
    @Column(name = "rc_document_path")
    private String rcDocumentPath;
    
    @Column(name = "insurance_document_path")
    private String insuranceDocumentPath;
    
    @Column(name = "profile_photo_path")
    private String profilePhotoPath;

    @Column(name = "bike_photo_url")
    private String bikePhotoUrl;

    @Column(name = "bike_photo_status", length = 20)
    private String bikePhotoStatus = "NOT_UPLOADED"; // NOT_UPLOADED, PENDING_REVIEW, VERIFIED, REJECTED

    @Column(name = "document_status", length = 20)
    private String documentStatus = "PENDING"; // PENDING, APPROVED, REJECTED
    
    @Column(name = "rejection_reason", length = 500)
    private String rejectionReason;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }
    
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
    
    // Constructors
    public Driver() {}
    
    public Driver(String firstName, String lastName, String email, String phone, 
                  String licenseNumber, String vehicleNumber) {
        this.firstName = firstName;
        this.lastName = lastName;
        this.email = email;
        this.phone = phone;
        this.licenseNumber = licenseNumber;
        this.vehicleNumber = vehicleNumber;
    }
    
    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }
    
    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    
    public String getLicenseNumber() { return licenseNumber; }
    public void setLicenseNumber(String licenseNumber) { this.licenseNumber = licenseNumber; }
    
    public String getVehicleNumber() { return vehicleNumber; }
    public void setVehicleNumber(String vehicleNumber) { this.vehicleNumber = vehicleNumber; }
    
    public Boolean getIsAvailable() { return isAvailable; }
    public void setIsAvailable(Boolean isAvailable) { this.isAvailable = isAvailable; }
    
    public Boolean getIsApproved() { return isApproved; }
    public void setIsApproved(Boolean isApproved) { this.isApproved = isApproved; }
    
    public Double getRating() { return rating; }
    public void setRating(Double rating) { this.rating = rating; }
    
    public Integer getTotalRides() { return totalRides; }
    public void setTotalRides(Integer totalRides) { this.totalRides = totalRides; }
    
    public String getLicenseDocumentPath() { return licenseDocumentPath; }
    public void setLicenseDocumentPath(String licenseDocumentPath) { this.licenseDocumentPath = licenseDocumentPath; }
    
    public String getRcDocumentPath() { return rcDocumentPath; }
    public void setRcDocumentPath(String rcDocumentPath) { this.rcDocumentPath = rcDocumentPath; }
    
    public String getInsuranceDocumentPath() { return insuranceDocumentPath; }
    public void setInsuranceDocumentPath(String insuranceDocumentPath) { this.insuranceDocumentPath = insuranceDocumentPath; }
    
    public String getProfilePhotoPath() { return profilePhotoPath; }
    public void setProfilePhotoPath(String profilePhotoPath) { this.profilePhotoPath = profilePhotoPath; }

    public String getBikePhotoUrl() { return bikePhotoUrl; }
    public void setBikePhotoUrl(String bikePhotoUrl) { this.bikePhotoUrl = bikePhotoUrl; }

    public String getBikePhotoStatus() { return bikePhotoStatus; }
    public void setBikePhotoStatus(String bikePhotoStatus) { this.bikePhotoStatus = bikePhotoStatus; }

    public String getDocumentStatus() { return documentStatus; }
    public void setDocumentStatus(String documentStatus) { this.documentStatus = documentStatus; }
    
    public String getRejectionReason() { return rejectionReason; }
    public void setRejectionReason(String rejectionReason) { this.rejectionReason = rejectionReason; }
    
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public BikeType getBikeType() { return bikeType; }
    public void setBikeType(BikeType bikeType) { this.bikeType = bikeType; }

    public String getFullName() {
        return firstName + " " + lastName;
    }

    public void incrementTotalRides() {
        this.totalRides++;
    }
}
