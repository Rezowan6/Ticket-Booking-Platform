# EventHive API

Event & ticket booking backend built with Node.js, Express 5, TypeScript and PostgreSQL. It supports role-based access (attendee / organizer), seat-count inventory, and transaction-safe booking and cancellation that prevents overselling.

## Links

- **Live API:** https://ticket-booking-platform-bhnf.onrender.com
- **GitHub:** https://github.com/Rezowan6/Ticket-Booking-Platform
- **Interview Video:** https://drive.google.com/file/d/19B6Oh2VLFn2Q5DBSA7FDxsB2i9ytc2HI/view?usp=drivesdk

## Tech Stack

- Node.js (22.x / 24.x), TypeScript (`strict: true`)
- Express 5
- PostgreSQL with native `pg` (Pool), raw parameterized SQL, no ORM
- bcrypt (10 salt rounds), jsonwebtoken
- Zod (request validation)
- Custom `AppError` class and centralized error-handling middleware

## Architecture

Feature-based modular layered architecture: **route → controller → service → repository**.

```
src/
├── app.ts
├── server.ts
├── config/        (env, db pool + transaction helper, schema)
├── middleware/    (auth, validate, error)
├── types/
├── utils/
└── modules/
    ├── auth/
    ├── event/
    └── booking/
```

## Key Design Decisions

- **No overselling:** booking and cancellation run inside a transaction and lock the event row with `SELECT ... FOR UPDATE`.
- **Database-level integrity:** `CHECK`, `UNIQUE`, `NOT NULL` and foreign key constraints, plus `ON DELETE CASCADE` from bookings to events.
- **`updated_at`** is refreshed automatically by a database trigger.
- **Parameterized queries** are used for every database operation. Dynamic `UPDATE` column names come from a fixed whitelist; values are always `$n`.
- Tables are created automatically on server start (`IF NOT EXISTS`).

## Setup

### 1. Clone and install

```bash
git clone https://github.com/YOUR_USERNAME/eventhive-api.git
cd eventhive-api
npm install
```

### 2. Environment variables

Create a `.env` file (see `.env.example`):

```env
DATABASE_URL=postgresql://user:password@host:5432/dbname
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRES_IN=7d
PORT=5000
```

### 3. Run

```bash
npm run dev      # development (auto-restart)
npm run build    # compile TypeScript to dist/
npm start        # run compiled build
```

Database tables are created automatically when the server starts.

## Authentication

Protected endpoints accept either header format:

```
Authorization: Bearer <JWT_TOKEN>
Authorization: <JWT_TOKEN>
```

JWT payload: `{ "id": <user id>, "role": "<role>" }`.
Missing, malformed, expired or invalid token returns `401`. Valid token with the wrong role returns `403`.

## Response Format

Success:

```json
{ "success": true, "message": "Operation description", "data": {} }
```

Error:

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [{ "field": "tickets_booked", "message": "Must be at least 1" }]
}
```

## API Endpoints

Base path: `/api/v1`

| #   | Method | Endpoint               | Access                |
| --- | ------ | ---------------------- | --------------------- |
| 1   | POST   | `/auth/signup`         | Public                |
| 2   | POST   | `/auth/login`          | Public                |
| 3   | POST   | `/events`              | Organizer             |
| 4   | GET    | `/events`              | Public                |
| 5   | GET    | `/events/:id`          | Public                |
| 6   | PATCH  | `/events/:id`          | Organizer (owner)     |
| 7   | DELETE | `/events/:id`          | Organizer (owner)     |
| 8   | POST   | `/bookings`            | Attendee / Organizer  |
| 9   | GET    | `/bookings`            | Authenticated         |
| 10  | PATCH  | `/bookings/:id/cancel` | Authenticated (owner) |

---

### 1. User Registration

`POST /api/v1/auth/signup` (Public)

`role` is optional (`attendee` or `organizer`), default `attendee`.

```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

**201 Created**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "role": "organizer",
    "created_at": "2026-11-15T09:00:00.000Z",
    "updated_at": "2026-11-15T09:00:00.000Z"
  }
}
```

Errors: `400` validation failure, `409` email already registered.

### 2. User Login

`POST /api/v1/auth/login` (Public)

```json
{ "email": "sarah@eventhive.com", "password": "securePassword123" }
```

**200 OK**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com",
      "role": "organizer"
    }
  }
}
```

Errors: `400` validation failure, `401` invalid email or password (same message for both).

### 3. Create Event

`POST /api/v1/events` (Organizer only)

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.0
}
```

**201 Created**

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

`organizer_id` is taken from the JWT, never from the body.
Errors: `400`, `401`, `403`.

### 4. Get All Events

`GET /api/v1/events` or `GET /api/v1/events?search=TypeScript` (Public)

`search` is a case-insensitive partial match on title or description. Results are ordered by `created_at` descending.

**200 OK**

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    { "id": 1, "title": "TypeScript Advanced Architecture", "...": "..." }
  ]
}
```

An empty result returns `200` with `"data": []`.

### 5. Get Single Event

`GET /api/v1/events/:id` (Public)

**200 OK**: event fields plus:

```json
"organizer": { "id": 1, "name": "Sarah Connor", "email": "sarah@eventhive.com" }
```

Errors: `400` invalid id, `404` event not found.

### 6. Update Event

`PATCH /api/v1/events/:id` (Organizer who owns the event)

Updatable: `title`, `description`, `category`, `date`, `location`, `total_seats`, `price` (at least one required).

```json
{ "title": "TypeScript Masterclass", "total_seats": 60 }
```

When `total_seats` is sent: `available_seats = new_total_seats - confirmed tickets sold`. If the result is negative the request is rejected with `400`. Price changes affect only future bookings.

**200 OK**: returns the updated event (`"message": "Event updated successfully"`).

Errors: `400` validation / empty body / seats below tickets sold, `401`, `403` not the owner, `404`.

### 7. Delete Event

`DELETE /api/v1/events/:id` (Organizer who owns the event)

**200 OK**

```json
{ "success": true, "message": "Event deleted successfully", "data": null }
```

Errors: `400` event has confirmed bookings, `401`, `403`, `404`. Cancelled bookings are removed together with the event (cascade).

### 8. Book Event Tickets

`POST /api/v1/bookings` (Attendee or Organizer)

```json
{ "event_id": 1, "tickets_booked": 2 }
```

Rules checked in order: event exists (`404`) → not the caller's own event (`403`) → event date not passed (`400`) → enough seats (`400`). `total_price = price * tickets_booked`.

**201 Created**

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "confirmed",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T11:15:00.000Z"
  }
}
```

Errors: `400`, `401`, `403`, `404`.

### 9. Get User Bookings

`GET /api/v1/bookings` (Authenticated). Returns only the caller's bookings, newest first.

**200 OK**

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "TypeScript Masterclass",
        "date": "2026-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub"
      },
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z"
    }
  ]
}
```

An empty list returns `200` with `"data": []`. Error: `401`.

### 10. Cancel Booking

`PATCH /api/v1/bookings/:id/cancel` (Authenticated, booking owner)

Rules checked in order: booking exists (`404`) → belongs to caller (`403`) → not already cancelled (`409`) → event not started (`400`). On success the status becomes `cancelled` and `tickets_booked` is added back to the event's `available_seats`.

**200 OK**: returns the booking with `"status": "cancelled"` (`"message": "Booking cancelled successfully"`).

Errors: `400` invalid id / event passed, `401`, `403`, `404`, `409`.

## HTTP Status Codes

| Code | Meaning                                       |
| ---- | --------------------------------------------- |
| 200  | Successful GET, PATCH, DELETE                 |
| 201  | Resource created                              |
| 400  | Validation failure or business-rule violation |
| 401  | Missing, expired or invalid token             |
| 403  | Insufficient permission or not the owner      |
| 404  | Resource not found                            |
| 409  | Duplicate email or conflicting state          |
| 500  | Unexpected server error                       |
