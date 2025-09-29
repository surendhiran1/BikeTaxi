package com.biketaxi.service;

import com.biketaxi.dto.RideDTO;
import com.biketaxi.entity.Ride;
import com.biketaxi.entity.User;
import com.biketaxi.entity.Driver;
import com.biketaxi.exception.UserNotFoundException;
import com.biketaxi.repository.RideRepository;
import com.biketaxi.repository.UserRepository;
import com.biketaxi.repository.DriverRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
public class RideService {

    @Autowired
    private RideRepository rideRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DriverRepository driverRepository;

    public RideDTO bookRide(RideDTO rideDTO) {
        // Fetch user
        Optional<User> userOpt = userRepository.findById(rideDTO.getUserId());
        if (userOpt.isEmpty()) {
            throw new UserNotFoundException(rideDTO.getUserId());
        }
        User user = userOpt.get();

        // Calculate fare based on bikeType
        double rate = getFareRate(rideDTO.getBikeType());
        double fare = 20.0 + (rideDTO.getDistance() * rate);

        // Create ride entity
        Ride ride = new Ride();
        ride.setUser(user);
        ride.setPickupLocation(rideDTO.getPickupLocation());
        ride.setDropLocation(rideDTO.getDropLocation());
        ride.setDistance(rideDTO.getDistance());
        ride.setFare(fare);
        ride.setBikeType(rideDTO.getBikeType());
        ride.setStatus(Ride.RideStatus.REQUESTED);

        // Handle driver selection if provided
        if (rideDTO.getDriverId() != null) {
            Optional<Driver> driverOpt = driverRepository.findById(rideDTO.getDriverId());
            if (driverOpt.isEmpty()) {
                throw new RuntimeException("Driver not found");
            }
            Driver driver = driverOpt.get();
            if (!driver.getIsApproved() || !driver.getIsAvailable()) {
                throw new RuntimeException("Driver not available");
            }
            ride.setDriver(driver);
            // Keep status as REQUESTED until driver accepts
        }

        // Save ride
        Ride savedRide = rideRepository.save(ride);

        // Convert to DTO
        RideDTO savedRideDTO = RideDTO.fromEntity(savedRide);
        savedRideDTO.setFare(fare);

        return savedRideDTO;
    }

    private double getFareRate(Driver.BikeType bikeType) {
        switch (bikeType) {
            case STANDARD: return 10.0;
            case PREMIUM: return 15.0;
            case LUXURY: return 20.0;
            default: return 10.0;
        }
    }

    public List<RideDTO> getRidesByUser(Long userId) {
        List<Ride> rides = rideRepository.findByUserId(userId);
        return rides.stream()
                .map(RideDTO::fromEntity)
                .collect(Collectors.toList());
    }

    public List<RideDTO> getRidesByDriver(Long driverId) {
        List<Ride> rides = rideRepository.findByDriverId(driverId);
        return rides.stream()
                .map(RideDTO::fromEntity)
                .collect(Collectors.toList());
    }

    public RideDTO getRideById(Long id) {
        Optional<Ride> rideOpt = rideRepository.findById(id);
        if (rideOpt.isEmpty()) {
            throw new RuntimeException("Ride not found");
        }
        return RideDTO.fromEntity(rideOpt.get());
    }

    public RideDTO updateRideStatus(Long id, Ride.RideStatus status, Long driverId) {
        Optional<Ride> rideOpt = rideRepository.findById(id);
        if (rideOpt.isEmpty()) {
            throw new RuntimeException("Ride not found");
        }

        Ride ride = rideOpt.get();
        ride.setStatus(status);

        if (driverId != null && status == Ride.RideStatus.ACCEPTED) {
            Optional<Driver> driverOpt = driverRepository.findById(driverId);
            if (driverOpt.isEmpty()) {
                throw new UserNotFoundException(driverId);
            }
            Driver driver = driverOpt.get();
            ride.setDriver(driver);
            driver.setIsAvailable(false);
        }

        if (status == Ride.RideStatus.COMPLETED || status == Ride.RideStatus.CANCELLED) {
            if (ride.getDriver() != null) {
                ride.getDriver().setIsAvailable(true);
            }
        }

        Ride updatedRide = rideRepository.save(ride);
        return RideDTO.fromEntity(updatedRide);
    }

    public void cancelRide(Long id, Long userId) {
        Optional<Ride> rideOpt = rideRepository.findByIdAndUserId(id, userId);
        if (rideOpt.isEmpty()) {
            throw new RuntimeException("Ride not found or unauthorized");
        }

        Ride ride = rideOpt.get();
        if (ride.getStatus() == Ride.RideStatus.COMPLETED) {
            throw new RuntimeException("Cannot cancel completed ride");
        }

        ride.cancelRide();
        rideRepository.save(ride);
    }

    public List<RideDTO> getAllRides() {
        List<Ride> rides = rideRepository.findAll();
        return rides.stream()
                .map(RideDTO::fromEntity)
                .collect(Collectors.toList());
    }

    public List<RideDTO> getAvailableRides() {
        List<Ride> rides = rideRepository.findByStatus(Ride.RideStatus.REQUESTED);
        return rides.stream()
                .map(RideDTO::fromEntity)
                .collect(Collectors.toList());
    }

    public List<RideDTO> getPendingRidesForDriver(Long driverId) {
        List<Ride> rides = rideRepository.findByDriverIdAndStatus(driverId, Ride.RideStatus.REQUESTED);
        return rides.stream()
                .map(RideDTO::fromEntity)
                .collect(Collectors.toList());
    }

    public List<RideDTO> getRidesByUserId(Long userId) {
        return getRidesByUser(userId);
    }

    public List<RideDTO> getRidesByDriverId(Long driverId) {
        return getRidesByDriver(driverId);
    }

    public RideDTO acceptRide(Long rideId, Long driverId) {
        return updateRideStatus(rideId, Ride.RideStatus.ACCEPTED, driverId);
    }

    public RideDTO startRide(Long rideId) {
        return updateRideStatus(rideId, Ride.RideStatus.ONGOING, null);
    }

    public RideDTO completeRide(Long rideId) {
        return updateRideStatus(rideId, Ride.RideStatus.COMPLETED, null);
    }

    public RideDTO cancelRide(Long rideId) {
        Optional<Ride> rideOpt = rideRepository.findById(rideId);
        if (rideOpt.isEmpty()) {
            throw new RuntimeException("Ride not found");
        }

        Ride ride = rideOpt.get();
        if (ride.getStatus() == Ride.RideStatus.COMPLETED) {
            throw new RuntimeException("Cannot cancel completed ride");
        }

        ride.cancelRide();
        Ride updatedRide = rideRepository.save(ride);
        return RideDTO.fromEntity(updatedRide);
    }
}
