package com.biketaxi.service;

import com.biketaxi.dto.FeedbackDTO;
import com.biketaxi.entity.Feedback;
import com.biketaxi.entity.User;
import com.biketaxi.entity.Driver;
import com.biketaxi.repository.FeedbackRepository;
import com.biketaxi.repository.UserRepository;
import com.biketaxi.repository.DriverRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class FeedbackService {

    @Autowired
    private FeedbackRepository feedbackRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DriverRepository driverRepository;

    public FeedbackDTO saveFeedback(FeedbackDTO feedbackDTO) {
        Feedback feedback = new Feedback();
        feedback.setUserId(feedbackDTO.getUserId());
        feedback.setDriverId(feedbackDTO.getDriverId());
        feedback.setRating(feedbackDTO.getRating());
        feedback.setComment(feedbackDTO.getComment());

        Feedback savedFeedback = feedbackRepository.save(feedback);

        // Update driver's average rating
        updateDriverRating(feedbackDTO.getDriverId());

        // Fetch user and driver names for DTO
        User user = userRepository.findById(savedFeedback.getUserId()).orElse(null);
        String userName = user != null ? user.getFullName() : "Unknown User";

        Driver driver = driverRepository.findById(savedFeedback.getDriverId()).orElse(null);
        String driverName = driver != null ? driver.getFullName() : "Unknown Driver";

        return new FeedbackDTO(
            savedFeedback.getId(),
            savedFeedback.getUserId(),
            userName,
            savedFeedback.getDriverId(),
            driverName,
            savedFeedback.getRating(),
            savedFeedback.getComment(),
            savedFeedback.getCreatedAt()
        );
    }

    private void updateDriverRating(Long driverId) {
        List<Feedback> driverFeedbacks = feedbackRepository.findByDriverId(driverId);
        if (!driverFeedbacks.isEmpty()) {
            double averageRating = driverFeedbacks.stream()
                .mapToInt(Feedback::getRating)
                .average()
                .orElse(0.0);

            Driver driver = driverRepository.findById(driverId).orElse(null);
            if (driver != null) {
                driver.setRating(averageRating);
                driverRepository.save(driver);
            }
        }
    }

    public List<FeedbackDTO> getAllFeedbacks() {
        List<Feedback> feedbacks = feedbackRepository.findAllByOrderByCreatedAtDesc();

        return feedbacks.stream().map(feedback -> {
            User user = userRepository.findById(feedback.getUserId()).orElse(null);
            String userName = user != null ? user.getFullName() : "Unknown User";

            Driver driver = driverRepository.findById(feedback.getDriverId()).orElse(null);
            String driverName = driver != null ? driver.getFullName() : "Unknown Driver";

            return new FeedbackDTO(
                feedback.getId(),
                feedback.getUserId(),
                userName,
                feedback.getDriverId(),
                driverName,
                feedback.getRating(),
                feedback.getComment(),
                feedback.getCreatedAt()
            );
        }).collect(Collectors.toList());
    }

    public List<FeedbackDTO> getFeedbacksByUserId(Long userId) {
        List<Feedback> feedbacks = feedbackRepository.findByUserId(userId);

        return feedbacks.stream().map(feedback -> {
            User user = userRepository.findById(feedback.getUserId()).orElse(null);
            String userName = user != null ? user.getFullName() : "Unknown User";

            Driver driver = driverRepository.findById(feedback.getDriverId()).orElse(null);
            String driverName = driver != null ? driver.getFullName() : "Unknown Driver";

            return new FeedbackDTO(
                feedback.getId(),
                feedback.getUserId(),
                userName,
                feedback.getDriverId(),
                driverName,
                feedback.getRating(),
                feedback.getComment(),
                feedback.getCreatedAt()
            );
        }).collect(Collectors.toList());
    }
}
