# Bike Taxi Booking System

A comprehensive bike taxi booking system built with Spring Boot backend and React frontend.

## Features

### Backend (Spring Boot)
- **User Management**: User registration and profile management
- **Driver Management**: Driver registration, approval, and status management
- **Ride Management**: Complete ride lifecycle from booking to completion
- **Admin Panel**: Administrative controls for managing users, drivers, and rides
- **RESTful APIs**: Well-structured REST endpoints
- **Database Integration**: JPA/Hibernate with MySQL

### Frontend (React)
- **User Dashboard**: Book rides, view ride history
- **Driver Dashboard**: Accept rides, manage assigned rides
- **Admin Dashboard**: Manage drivers, users, and monitor rides
- **Material-UI**: Modern, responsive UI components
- **Role-based Access**: Different interfaces for different user types

## Technology Stack

### Backend
- **Java 17**
- **Spring Boot 3.x**
- **Spring Data JPA**
- **MySQL Database**
- **Maven** (build tool)

### Frontend
- **React 18**
- **Material-UI (MUI)**
- **Axios** (HTTP client)
- **React Router** (routing)
- **npm** (package manager)

## Project Structure

```
BIKETAXI/
├── backend/
│   ├── src/main/java/com/biketaxi/
│   │   ├── controller/     # REST controllers
│   │   ├── dto/           # Data Transfer Objects
│   │   ├── entity/        # JPA entities
│   │   ├── exception/     # Exception handlers
│   │   ├── repository/    # Data repositories
│   │   └── service/       # Business logic
│   └── pom.xml
├── frontend/
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/        # Dashboard components
│   │   └── services/     # API services
│   └── package.json
└── README.md
```

## Getting Started

### Quick Setup

Run the setup script to automatically check prerequisites and build the project:

```bash
chmod +x setup.sh
./setup.sh
```

### Prerequisites
- Java 17 or higher
- Node.js 16 or higher
- MySQL 8.0 or higher
- Maven 3.6 or higher

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Configure Database:**
   Update `src/main/resources/application.properties`:
   ```properties
   spring.datasource.url=jdbc:mysql://localhost:3306/biketaxi
   spring.datasource.username=root
   spring.datasource.password=9986132559
   ```

3. **Create Database:**
   ```sql
   CREATE DATABASE biketaxi;
   ```

4. **Build and Run:**
   ```bash
   mvn clean compile
   mvn spring-boot:run
   ```

   The backend will start on `http://localhost:8080`

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install Dependencies:**
   ```bash
   npm install
   ```

3. **Start Development Server:**
   ```bash
   npm start
   ```

   The frontend will start on `http://localhost:3000`

## API Endpoints

### Users
- `GET /api/users` - Get all users
- `POST /api/users` - Create user
- `GET /api/users/{id}` - Get user by ID
- `PUT /api/users/{id}` - Update user
- `DELETE /api/users/{id}` - Delete user

### Drivers
- `GET /api/drivers` - Get all drivers
- `POST /api/drivers` - Create driver
- `GET /api/drivers/{id}` - Get driver by ID
- `PUT /api/drivers/{id}/approve` - Approve driver
- `PUT /api/drivers/{id}/block` - Block driver

### Rides
- `POST /api/rides/book` - Book a ride
- `GET /api/rides/{id}` - Get ride by ID
- `GET /api/rides/user/{userId}` - Get user's rides
- `GET /api/rides/driver/{driverId}` - Get driver's rides
- `PUT /api/rides/{rideId}/accept/{driverId}` - Accept ride
- `PUT /api/rides/{rideId}/start` - Start ride
- `PUT /api/rides/{rideId}/complete` - Complete ride
- `PUT /api/rides/{rideId}/cancel` - Cancel ride

## Usage

1. **Start both backend and frontend servers**
2. **Open browser and navigate to `http://localhost:3000`**
3. **Use the role selector in the top-right to switch between:**
   - User Dashboard (book rides, view history)
   - Driver Dashboard (accept rides, manage trips)
   - Admin Dashboard (manage users, drivers, rides)

## Features in Detail

### User Features
- Register and manage profile
- Book rides with pickup/drop locations
- View ride history and status
- Cancel pending rides

### Driver Features
- Register with vehicle and license details
- View available rides
- Accept and manage assigned rides
- Track ride progress (accept → start → complete)

### Admin Features
- Approve/reject driver registrations
- Block/unblock drivers
- Monitor all rides and users
- View system statistics

## Database Schema

The system uses the following main entities:
- **Users**: Customer information
- **Drivers**: Driver details and status
- **Rides**: Ride booking and status tracking
- **Admins**: Administrative users

## Security Considerations

- Input validation on all endpoints
- Unique constraints on emails and phone numbers
- Role-based access control
- Error handling and logging

## Future Enhancements

- Real-time ride tracking with WebSocket
- Payment integration
- GPS location services
- Rating and review system
- Push notifications
- Mobile app development

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.
