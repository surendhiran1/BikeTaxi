package com.biketaxi.repository;

import com.biketaxi.entity.Feedback;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface FeedbackRepository extends JpaRepository<Feedback, Long> {

    List<Feedback> findByUserId(Long userId);

    List<Feedback> findByDriverId(Long driverId);

    List<Feedback> findAllByOrderByCreatedAtDesc();
}
