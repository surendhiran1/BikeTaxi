package com.biketaxi.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDateTime;

public class FeedbackDTO {

    private Long id;
    private Long userId;
    private String userName; // For display purposes
    private Long driverId;
    private String driverName; // For display purposes
    private Integer rating;
    private String comment;
    private LocalDateTime createdAt;

    // Constructors
    public FeedbackDTO() {}

    public FeedbackDTO(Long id, Long userId, String userName, Long driverId, String driverName, Integer rating, String comment, LocalDateTime createdAt) {
        this.id = id;
        this.userId = userId;
        this.userName = userName;
        this.driverId = driverId;
        this.driverName = driverName;
        this.rating = rating;
        this.comment = comment;
        this.createdAt = createdAt;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getUserName() { return userName; }
    public void setUserName(String userName) { this.userName = userName; }

    public Long getDriverId() { return driverId; }
    public void setDriverId(Long driverId) { this.driverId = driverId; }

    public String getDriverName() { return driverName; }
    public void setDriverName(String driverName) { this.driverName = driverName; }

    public Integer getRating() { return rating; }
    public void setRating(Integer rating) { this.rating = rating; }

    public String getComment() { return comment; }
    public void setComment(String comment) { this.comment = comment; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
