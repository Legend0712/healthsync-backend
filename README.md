# HealthSync API

A RESTful backend for the **HealthSync** healthcare platform, built with Node.js and Express.js. It serves doctor information and manages appointment bookings using JSON-file storage — no database required.

This is the backend integration phase of the HealthSync project: a clean, modular, middleware-driven API following REST conventions and standard HTTP semantics.

---

## Project Overview

| | |
|---|---|
| **Service name** | `healthsync-backend` |
| **Runtime** | Node.js 18+ |
| **Framework** | Express.js 4 |
| **Storage** | Flat JSON files (`data/doctors.json`, `data/appointments.json`) |
| **Architecture** | Routes → Controllers → Middleware, with centralized error handling |

The API exposes two resources:

- **Doctors** — read-only directory of healthcare providers.
- **Appointments** — full CRUD for booking, viewing, updating, and cancelling appointments, validated against the doctors list.

---

## Folder Structure

```
healthsync-backend/
├── server.js                      # Express app entry point
├── package.json
├── .env.example                   # Environment variable template
├── routes/
│   ├── doctors.js                 # /api/doctors route definitions
│   └── appointments.js            # /api/appointments route definitions
├── controllers/
│   ├── doctorsController.js       # Doctor business logic
│   └── appointmentsController.js  # Appointment CRUD logic
├── middleware/
│   ├── validation.js              # Request body & param validation
│   └── errorHandler.js            # 404 + centralized error handler
├── utils/
│   ├── jsonStore.js                # Safe JSON file read/write helper
│   ├── ApiError.js                 # Custom error class with status codes
│   └── response.js                 # Standard success-response envelope
├── data/
│   ├── doctors.json                # Seed data — 10 doctors
│   └── appointments.json           # Appointment records (starts empty)
└── README.md
```

---

## Technologies Used

- **Node.js** — JavaScript runtime
- **Express.js** — web framework / routing
- **CORS** — cross-origin request support, configurable via environment variable
- **dotenv** — environment variable management
- **Native `fs/promises`** — JSON file persistence (no ORM/database)
- **nodemon** (dev dependency) — auto-restart during development

---

## Installation Guide

### Prerequisites
- Node.js v18 or later
- npm

### Steps

```bash
# 1. Navigate into the project folder
cd healthsync-backend

# 2. Install dependencies
npm install

# 3. Create your local environment file
cp .env.example .env

# 4. Start the server
npm start

# — or, for development with auto-restart on file changes —
npm run dev
```

The API will be available at `http://localhost:5000` (or whichever `PORT` you set in `.env`).

### Environment Variables (`.env`)

| Variable | Description | Default |
|---|---|---|
| `PORT` | Port the server listens on | `5000` |
| `CORS_ORIGIN` | Allowed origin(s), comma-separated, or `*` for all | `*` |
| `NODE_ENV` | `development` or `production` | `development` |

---

## API Endpoints

### Health Check

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Returns API status and available endpoint map |

### Doctors

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/doctors` | Returns all doctors. Optional `?specialization=Cardiology` filter |
| `GET` | `/api/doctors/:id` | Returns a single doctor by ID |

### Appointments

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/appointments` | Returns all appointments. Optional `?doctorId=1` filter |
| `GET` | `/api/appointments/:id` | Returns a single appointment by ID |
| `POST` | `/api/appointments` | Creates a new appointment |
| `PUT` | `/api/appointments/:id` | Updates an existing appointment (partial updates supported) |
| `DELETE` | `/api/appointments/:id` | Deletes an appointment |

---

## Validation Rules

Applied via `middleware/validation.js` on every write to `/api/appointments`:

| Field | Rule |
|---|---|
| `name` | Required, minimum 3 characters |
| `email` | Required, must match a valid email format |
| `doctorId` | Required, must be a number, and must match an existing doctor's ID |
| `appointmentDate` | Required, cannot be empty, must be a parseable date |
| `status` *(PUT only)* | Optional; if provided must be one of `confirmed`, `cancelled`, `completed` |

- On `POST`, all four core fields are required.
- On `PUT`, fields are optional individually, but **at least one** updatable field must be present, and any field that *is* present must pass its own rule.
- All validation errors are collected and returned together in a single `400` response — not just the first failure.
- Route params (`:id`) are validated separately and must be a positive integer, otherwise the API returns `400` before even looking up the resource.

---

## Request & Response Examples

### `GET /api/doctors`

```bash
curl http://localhost:5000/api/doctors
```

```json
{
  "success": true,
  "message": "Doctors retrieved successfully.",
  "data": [
    {
      "id": 1,
      "name": "Dr. Sarah Wilson",
      "specialization": "Cardiology",
      "experience": 12,
      "availability": "Mon-Fri"
    }
  ]
}
```

### `GET /api/doctors/:id` — not found

```bash
curl http://localhost:5000/api/doctors/999
```

```json
{
  "success": false,
  "message": "Doctor with ID 999 was not found."
}
```
*(HTTP 404)*

### `POST /api/appointments`

```bash
curl -X POST http://localhost:5000/api/appointments \
  -H "Content-Type: application/json" \
  -d '{
        "name": "John Doe",
        "email": "john@example.com",
        "doctorId": 1,
        "appointmentDate": "2026-07-01"
      }'
```

```json
{
  "success": true,
  "message": "Appointment created successfully.",
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "doctorId": 1,
    "appointmentDate": "2026-07-01",
    "status": "confirmed",
    "createdAt": "2026-06-21T18:09:24.697Z"
  }
}
```
*(HTTP 201)*

### `POST /api/appointments` — validation failure

```bash
curl -X POST http://localhost:5000/api/appointments \
  -H "Content-Type: application/json" \
  -d '{ "name": "Jo", "email": "not-an-email", "doctorId": 999, "appointmentDate": "" }'
```

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": [
    "Name is required and must contain at least 3 characters.",
    "A valid email address is required.",
    "Doctor ID 999 does not exist.",
    "Appointment date is required and cannot be empty."
  ]
}
```
*(HTTP 400)*

### `PUT /api/appointments/:id`

```bash
curl -X PUT http://localhost:5000/api/appointments/1 \
  -H "Content-Type: application/json" \
  -d '{ "status": "cancelled" }'
```

```json
{
  "success": true,
  "message": "Appointment updated successfully.",
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "doctorId": 1,
    "appointmentDate": "2026-07-01",
    "status": "cancelled",
    "createdAt": "2026-06-21T18:09:24.697Z",
    "updatedAt": "2026-06-21T18:09:24.712Z"
  }
}
```
*(HTTP 200)*

### `DELETE /api/appointments/:id`

```bash
curl -i -X DELETE http://localhost:5000/api/appointments/1
```

```
HTTP/1.1 204 No Content
```
*(No response body, per HTTP spec)*

### Unmatched route

```bash
curl http://localhost:5000/api/unknown
```

```json
{
  "success": false,
  "message": "Route not found: GET /api/unknown"
}
```
*(HTTP 404)*

---

## HTTP Status Codes Used

| Code | Meaning | Used when |
|---|---|---|
| `200 OK` | Success | Successful `GET` / `PUT` |
| `201 Created` | Resource created | Successful `POST` |
| `204 No Content` | Success, no body | Successful `DELETE` |
| `400 Bad Request` | Invalid input | Failed validation, malformed `:id` |
| `404 Not Found` | Resource/route missing | Unknown doctor/appointment ID, unmatched route |
| `500 Internal Server Error` | Unexpected failure | Uncaught exceptions, file I/O errors |

---

## Error Handling

All errors funnel through a **single centralized handler** (`middleware/errorHandler.js`):

- Controllers and middleware throw a custom `ApiError(statusCode, message, details?)` and call `next(err)`.
- `notFoundHandler` catches any request that didn't match a route and forwards a `404 ApiError`.
- `globalErrorHandler` (registered last in `server.js`) formats every error into the same JSON shape:

```json
{ "success": false, "message": "...", "errors": ["...optional field-level details..."] }
```

- Unexpected (non-`ApiError`) exceptions are logged server-side and returned to the client as a generic `500` — stack traces are never leaked in production (`NODE_ENV=production`).

---

## Sample Doctor Data

Ten doctors are seeded in `data/doctors.json` across six specialties: Cardiology, Neurology, Orthopedics, Dermatology, Pediatrics, and General Medicine.

```json
{
  "id": 1,
  "name": "Dr. Sarah Wilson",
  "specialization": "Cardiology",
  "experience": 12,
  "availability": "Mon-Fri"
}
```

---

## Design Notes

- **Separation of concerns**: routes only wire HTTP verbs to controllers; controllers contain business logic; middleware owns cross-cutting validation/error concerns; `utils/` holds reusable, stateless helpers.
- **Safe concurrent writes**: `utils/jsonStore.js` serializes writes per file so two near-simultaneous requests can't corrupt the JSON store.
- **Stable IDs**: new appointment IDs are computed as `max(existing IDs) + 1`, so IDs stay unique even after deletions (rather than relying on array length).
- **Testable app export**: `server.js` only calls `app.listen()` when run directly, so the Express app can be imported by a test suite without binding a port.

---

## License

MIT — built for educational/portfolio purposes as part of the DecodeLabs Project 2 assignment.
