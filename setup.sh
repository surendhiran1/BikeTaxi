#!/bin/bash

echo "🚀 Bike Taxi Booking System Setup"
echo "=================================="

# Check if MySQL is running
echo "📋 Checking prerequisites..."

# Check Java
if ! command -v java &> /dev/null; then
    echo "❌ Java is not installed. Please install Java 17 or higher."
    exit 1
else
    echo "✅ Java is installed: $(java -version 2>&1 | head -n 1)"
fi

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 16 or higher."
    exit 1
else
    echo "✅ Node.js is installed: $(node --version)"
fi

# Check Maven
if ! command -v mvn &> /dev/null; then
    echo "❌ Maven is not installed. Please install Maven 3.6 or higher."
    exit 1
else
    echo "✅ Maven is installed: $(mvn --version | head -n 1)"
fi

echo ""
echo "🗄️  Database Setup"
echo "=================="
echo "Please ensure MySQL is running and create the database:"
echo "1. Start MySQL server"
echo "2. Run: mysql -u root -p"
echo "3. Execute: CREATE DATABASE biketaxi;"
echo "4. Update database credentials in backend/src/main/resources/application.properties if needed"
echo ""

echo "🔧 Backend Setup"
echo "================"
cd backend
echo "Building backend..."
mvn clean compile
if [ $? -eq 0 ]; then
    echo "✅ Backend compiled successfully"
else
    echo "❌ Backend compilation failed"
    exit 1
fi

echo ""
echo "🎨 Frontend Setup"
echo "================="
cd ../frontend
echo "Installing frontend dependencies..."
npm install
if [ $? -eq 0 ]; then
    echo "✅ Frontend dependencies installed successfully"
else
    echo "❌ Frontend dependency installation failed"
    exit 1
fi

echo ""
echo "🎉 Setup Complete!"
echo "=================="
echo ""
echo "To run the application:"
echo "1. Start MySQL and ensure database 'biketaxi' exists"
echo "2. Start backend: cd backend && mvn spring-boot:run"
echo "3. Start frontend: cd frontend && npm start"
echo ""
echo "The application will be available at:"
echo "- Frontend: http://localhost:3000"
echo "- Backend API: http://localhost:8080"
echo ""
echo "Happy coding! 🚀"
