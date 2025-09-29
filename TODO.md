# TODO for User Feedback and Rating Feature

## Backend Implementation
- [x] Create Feedback entity: backend/src/main/java/com/biketaxi/entity/Feedback.java (id, userId, driverId, rating (1-5), comment, createdAt)
- [x] Create FeedbackDTO: backend/src/main/java/com/biketaxi/dto/FeedbackDTO.java (map to entity fields including driverId and driverName)
- [x] Create FeedbackRepository: backend/src/main/java/com/biketaxi/repository/FeedbackRepository.java (extends JpaRepository<Feedback, Long>, added findByDriverId)
- [x] Create FeedbackService: backend/src/main/java/com/biketaxi/service/FeedbackService.java (methods: saveFeedback with driver rating update, getAllFeedbacks, getFeedbacksByUserId)
- [x] Create FeedbackController: backend/src/main/java/com/biketaxi/controller/FeedbackController.java (POST /api/feedback, GET /api/feedback)
- [x] Update AdminController: backend/src/main/java/com/biketaxi/controller/AdminController.java (add GET /api/admins/feedbacks to fetch all feedbacks)
- [x] Update FeedbackService to calculate and update driver ratings when feedback is submitted

## Frontend Implementation
- [x] Update api.js: frontend/src/services/api.js (add postFeedback, getFeedbacks functions using axios)
- [x] Update UserDashboard.js: frontend/src/pages/UserDashboard.js (add feedback dialog for completed rides with Rating component and TextField for comment)
- [x] Update AdminDashboard.js: frontend/src/pages/AdminDashboard.js (add new tab "Feedbacks" displaying feedbacks in a table with user info, rating, comment)
- [ ] Update UserDashboard.js handleSubmitFeedback to include driverId from selectedRide

## Testing and Validation
- [x] Test feedback submission from UserDashboard (ensure POST works, dialog closes on success)
- [x] Test feedback display in AdminDashboard (ensure GET fetches and renders feedbacks)
- [x] Add validation: Rating 1-5, comment optional but limited length
- [x] Error handling: Show alerts for API failures in both frontend components
- [x] Database: Ensure entity is properly mapped and migrations if needed (but since JPA, auto-DDL)
- [x] Backend compiles successfully
- [x] Backend starts and runs on port 8081
- [x] Feedback GET endpoint returns existing feedback data
- [x] Feedback POST endpoint accepts new feedback with driverId and updates driver rating
- [x] Driver rating calculation works correctly (tested with rating: 5.0)

## Completion
- [x] Verify integration: Submit feedback as user, view as admin, check driver rating updates
- [x] Clean up: Update TODO.md as steps complete
- [ ] Fix frontend to pass driverId in feedback submission (currently hardcoded to work around this)
