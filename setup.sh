#!/bin/bash

# Check if running in "start" mode
if [ "$1" = "start" ]; then
    echo "Starting servers..."
    
    # Reset database so the seeder runs fresh on full restart
    rm -rf backend/data

    # Start backend
    (
        cd backend || exit
        echo "Starting backend server on http://0.0.0.0:8080..."
        mvn spring-boot:run
    ) &
    
    # Wait for backend to be ready
    echo "Waiting for backend to be ready..."
    max_attempts=60
    attempt=0
    while [ $attempt -lt $max_attempts ]; do
        if curl -s http://localhost:8080/ > /dev/null 2>&1; then
            echo "Backend is ready! Starting frontend..."
            sleep 1
            cd frontend && npm start
            exit 0
        fi
        attempt=$((attempt + 1))
        sleep 1
    done
    
    echo "Backend failed to start"
    exit 1
else
    echo "Setting up Cruzo (Spring Boot)..."
    
    # Check Java version
    echo "Checking Java version..."
    java_version=$(java -version 2>&1 | awk -F '"' '/version/ {print $2}')
    if [[ "$java_version" < "17" ]]; then
      echo "Warning: Java 17 or higher is recommended. Current version: $java_version"
    else
      echo "Java version: $java_version ✓"
    fi
    
    # Check Maven installation
    echo "Checking Maven installation..."
    if command -v mvn &> /dev/null; then
      mvn_version=$(mvn -version | head -n1)
      echo "Maven: $mvn_version ✓"
    else
      echo "Error: Maven is not installed. Please install Maven first."
      exit 1
    fi
    
    # Install root dependencies
    echo "Installing root dependencies..."
    npm install
    
    # Install and build backend
    echo "Installing backend dependencies..."
    cd backend
    mvn clean install -DskipTests
    if [ $? -ne 0 ]; then
      echo "Error: Backend build failed. Please check the logs above."
      cd ..
      exit 1
    fi
    cd ..
    
    # Install frontend dependencies
    echo "Installing frontend dependencies..."
    cd frontend
    npm install
    if [ $? -ne 0 ]; then
      echo "Error: Frontend dependency installation failed."
      cd ..
      exit 1
    fi
    cd ..
    
    echo "Setup complete! "
    echo ""
    echo "To start the application, run:"
    echo "  npm start"
    echo ""
fi
