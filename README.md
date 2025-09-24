# Event Booking System API

A RESTful API for managing events, user registration, and bookings.

---

## Base URL

```
http://localhost:3000/api
```

---

## Authentication Endpoints

### 1. Register a New User

**POST** `/auth/register`

Registers a new user.

**Request Body:**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (201 Created):**

```json
{
  "message": "User registered successfully",
  "token": "<jwt-token>",
  "user": {
    "id": "64f1a2b3c8d9e7f5a1b2c3d4",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

**Error Responses:**

* `400 Bad Request` - User already exists
* `500 Internal Server Error` - Registration failed

---

### 2. User Login

**POST** `/auth/login`

Authenticate a user and return JWT token.

**Request Body:**

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (200 OK):**

```json
{
  "message": "Login successful",
  "token": "<jwt-token>",
  "user": {
    "id": "64f1a2b3c8d9e7f5a1b2c3d4",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

**Error Responses:**

* `400 Bad Request` - Invalid credentials
* `429 Too Many Requests` - Rate limit exceeded
* `500 Internal Server Error` - Login failed

---

## Event Endpoints

### 3. Get All Events

**GET** `/events`

Retrieve events list with optional filters and pagination.

**Query Parameters (optional):**

| Parameter | Type   | Description                  |
| --------- | ------ | ---------------------------- |
| start     | string | Start date (YYYY-MM-DD)      |
| end       | string | End date (YYYY-MM-DD)        |
| page      | number | Page number (default: 1)     |
| limit     | number | Items per page (default: 10) |

**Response (200 OK):**

```json
{
  "events": [...],
  "pagination": {
    "current": 1,
    "pages": 5,
    "total": 42
  }
}
```

---

### 4. Create a New Event (Admin Only)

**POST** `/events`

**Headers:**

```
Authorization: Bearer <jwt-token>
Content-Type: application/json
```

**Request Body:**

```json
{
  "name": "New Year Party",
  "date": "2023-12-31",
  "capacity": 200
}
```

**Response (201 Created):**

```json
{
  "message": "Event created successfully",
  "event": {...}
}
```

**Error Responses:**

* `401 Unauthorized` - No token provided
* `403 Forbidden` - User is not admin
* `500 Internal Server Error` - Event creation failed

---

### 5. Update an Event (Admin Only)

**PUT** `/events/:id`

**Headers:**

```
Authorization: Bearer <jwt-token>
Content-Type: application/json
```

**Request Body:**

```json
{
  "name": "Updated Event Name",
  "date": "2023-12-25",
  "capacity": 150
}
```

**Error Responses:**

* `401 Unauthorized`
* `403 Forbidden`
* `404 Not Found`
* `500 Internal Server Error`

---

### 6. Delete an Event (Admin Only)

**DELETE** `/events/:id`

**Headers:**

```
Authorization: Bearer <jwt-token>
```

**Error Responses:**

* `401 Unauthorized`
* `403 Forbidden`
* `404 Not Found`
* `500 Internal Server Error`

---

### 7. Export Events as CSV (Admin Only)

**GET** `/events/export`

**Headers:**

```
Authorization: Bearer <jwt-token>
```

**Response:** CSV file download (events.csv)

**CSV Format Example:**

```
Event Name,Date,Total Capacity,Available Seats,Created By
Tech Conference 2023,2023-12-15,100,85,John Doe
New Year Party,2023-12-31,200,200,John Doe
```

---

## Error Response Format

```json
{
  "message": "Error description",
  "error": "Detailed error message (optional)"
}
```

---

## Rate Limiting

| Endpoint      | Limit                              |
| ------------- | ---------------------------------- |
| `/auth/login` | 5 attempts per 15 minutes per IP   |
| All others    | 100 requests per 15 minutes per IP |

---

## Status Codes

| Code | Meaning               |
| ---- | --------------------- |
| 200  | Success               |
| 201  | Created successfully  |
| 400  | Bad request           |
| 401  | Unauthorized          |
| 403  | Forbidden             |
| 404  | Resource not found    |
| 429  | Too many requests     |
| 500  | Internal server error |

---

## Example Usage Flow

**Register a user**

```bash
curl -X POST http://localhost:3000/api/auth/register \
-H "Content-Type: application/json" \
-d '{"name":"Alice Smith","email":"alice@example.com","password":"securepassword123"}'
```

**Login**

```bash
curl -X POST http://localhost:3000/api/auth/login \
-H "Content-Type: application/json" \
-d '{"email":"alice@example.com","password":"securepassword123"}'
```

**Get events**

```bash
curl -X GET "http://localhost:3000/api/events?page=1&limit=5"
```

**Create event (admin)**

```bash
curl -X POST http://localhost:3000/api/events \
-H "Content-Type: application/json" \
-H "Authorization: Bearer <jwt-token>" \
-d '{"name":"Music Festival","date":"2024-01-15","capacity":500}'
```

---

This README covers all endpoints implemented in the Event Booking System API.
