package com.biketaxi.repository;

import com.biketaxi.entity.Ride;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface RideRepository extends JpaRepository<Ride, Long> {

    List<Ride> findByUserId(Long userId);

    List<Ride> findByDriverId(Long driverId);

    List<Ride> findByStatus(Ride.RideStatus status);

    @Query("SELECT r FROM Ride r WHERE r.user.id = :userId AND r.status = :status")
    List<Ride> findActiveRidesByUser(@Param("userId") Long userId, @Param("status") Ride.RideStatus status);

    Optional<Ride> findByIdAndUserId(Long id, Long userId);

    @Query("SELECT COUNT(r) FROM Ride r WHERE r.status = 'COMPLETED' AND r.driver.id = :driverId")
    Long countDriverCompletedRides(@Param("driverId") Long driverId);

    @Query("SELECT SUM(r.fare) FROM Ride r WHERE r.status = 'COMPLETED' AND r.driver.id = :driverId")
    Double getDriverEarnings(@Param("driverId") Long driverId);

    List<Ride> findByDriverIdAndStatus(Long driverId, Ride.RideStatus status);
}
