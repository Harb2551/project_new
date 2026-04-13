# Cruzo(React + Spring Boot): Host a Car

## Overview

Cruzo is a car rental app, similar to Turo. The app includes features to host cars and manage them via the 'My Cars' section. However, this functionality is currently not working as expected.

Your task is to fix the feature in the backend.

## Expected API Behavior

### POST /api/cars/host

**Purpose:** Submit a new car

**Auth:** Required (Bearer token)

**Request Body:**

```json
{
  "make": "Honda",
  "model": "City",
  "year": 2022,
  "edition": "VX",
  "location": "Edinburgh",
  "pricePerDay": "1500.00",
  "description": "A well-maintained Honda City, perfect for city drives.",
  "images": ["/assets/sample/car-sample.jpg"],
  "available": true,
  "features": {
    "seats": 5,
    "transmission": "Automatic",
    "fuelType": "Petrol",
    "safety": ["ABS", "Airbags"],
    "connectivity": ["Bluetooth", "USB"]
  }
}
```

**Success Response (201):**

```json
{
  "success": true,
  "data": {
    "id": 1,
    "ownerId": 1,
    "title": "Honda City",
    "description": "A well-maintained Honda City, perfect for city drives.",
    "pricePerDay": 1500.00,
    "location": "Edinburgh",
    "edition": "VX",
    "year": 2022,
    "make": "Honda",
    "model": "City",
    "images": ["/assets/sample/car-sample.jpg"],
    "features": {
      "seats": 5,
      "transmission": "Automatic",
      "fuelType": "Petrol",
      "safety": ["ABS", "Airbags"],
      "connectivity": ["Bluetooth", "USB"]
    },
    "rating": { "average": 0.0, "totalReviews": 0, "totalTrips": 0 },
    "hostInfo": {
      "name": "Alex",
      "joinDate": "Jan 2024",
      "totalTrips": 0,
      "isAllStarHost": false
    },
    "available": true,
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
}
```

---

### GET /api/cars/my-cars

**Purpose:** Fetch only the authenticated user's own cars

**Auth:** Required (Bearer token)

**Success Response (200):**

```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "id": 1,
      "ownerId": 1,
      "title": "Honda City",
      "description": "A well-maintained Honda City, perfect for city drives.",
      "pricePerDay": 1500.00,
      "location": "Edinburgh",
      "edition": "VX",
      "year": 2022,
      "make": "Honda",
      "model": "City",
      "images": ["/assets/sample/car-sample.jpg"],
      "features": {
        "seats": 5,
        "transmission": "Automatic",
        "fuelType": "Petrol",
        "safety": ["ABS", "Airbags"],
        "connectivity": ["Bluetooth", "USB"]
      },
      "rating": { "average": 0.0, "totalReviews": 0, "totalTrips": 0 },
      "hostInfo": {
        "name": "Alex",
        "joinDate": "Jan 2024",
        "totalTrips": 0,
        "isAllStarHost": false
      },
      "available": true,
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    }
  ]
}
```

---

### GET /api/cars/{id}

**Purpose:** Fetch a single car by ID

**Auth:** Not required

**Success Response (200):**

```json
{
  "success": true,
  "data": {
    "id": 1,
    "ownerId": 1,
    "title": "Honda City",
    "description": "A well-maintained Honda City, perfect for city drives.",
    "pricePerDay": 1500.00,
    "location": "Edinburgh",
    "edition": "VX",
    "year": 2022,
    "make": "Honda",
    "model": "City",
    "images": ["/assets/sample/car-sample.jpg"],
    "features": {
      "seats": 5,
      "transmission": "Automatic",
      "fuelType": "Petrol",
      "safety": ["ABS", "Airbags"],
      "connectivity": ["Bluetooth", "USB"]
    },
    "rating": { "average": 0.0, "totalReviews": 0, "totalTrips": 0 },
    "hostInfo": {
      "name": "Alex",
      "joinDate": "Jan 2024",
      "totalTrips": 0,
      "isAllStarHost": false
    },
    "available": true,
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
}
```

---

### PUT /api/cars/{id}

**Purpose:** Update an existing car

**Auth:** Required (Bearer token, must be owner)

**Request Body:**

```json
{ "make": "Toyota", "model": "Camry", "year": 2023 }
```

**Success Response (200):**

```json
{
  "success": true,
  "data": {
    "id": 1,
    "ownerId": 1,
    "title": "Toyota Camry",
    "description": "A well-maintained Honda City, perfect for city drives.",
    "pricePerDay": 1500.00,
    "location": "Edinburgh",
    "edition": "VX",
    "year": 2023,
    "make": "Toyota",
    "model": "Camry",
    "images": ["/assets/sample/car-sample.jpg"],
    "features": {
      "seats": 5,
      "transmission": "Automatic",
      "fuelType": "Petrol",
      "safety": ["ABS", "Airbags"],
      "connectivity": ["Bluetooth", "USB"]
    },
    "rating": { "average": 0.0, "totalReviews": 0, "totalTrips": 0 },
    "hostInfo": {
      "name": "Alex",
      "joinDate": "Jan 2024",
      "totalTrips": 0,
      "isAllStarHost": false
    },
    "available": true,
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
}
```

**Error Responses:**

Not the owner (403):

```json
{ "success": false, "message": "You do not have permission to update this car." }
```

Car not found (404):

```json
{ "success": false, "message": "Car not found." }
```

---

## Additional Information

- To manually reset the database, stop the running server and then restart it.
- The code repository may intentionally contain other issues that are unrelated to this specific task. Please focus only on the described task requirements and address bugs or errors directly associated with them.
- If you're using Run and Debug mode in the IDE, the frontend server may start before the backend (including database seeding) is ready. In that case, the frontend might not display any data. Please reload the preview once the backend setup is complete.
