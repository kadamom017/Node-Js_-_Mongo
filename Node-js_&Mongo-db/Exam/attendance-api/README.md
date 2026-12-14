# Employee Attendance REST API

A Node.js REST API for faculty registration, authentication and daily attendance management. Faculty members can securely log in, mark their attendance once per day, retrieve today's attendance and search their own attendance records by date.

## Features

- Faculty registration with bcryptjs password hashing
- Login with JSON Web Token (JWT) authentication
- Protected attendance routes using authentication middleware
- Daily attendance marking with duplicate prevention
- Today's attendance retrieval and date-based filtering
- MongoDB persistence using Mongoose
- Indian Standard Time (Asia/Kolkata) for attendance dates

## Tech Stack

| Technology | Purpose |
| --- | --- |
| Node.js | JavaScript runtime |
| Express.js | REST API framework |
| MongoDB | Database |
| Mongoose | MongoDB object modeling |
| jsonwebtoken | JWT generation and verification |
| bcryptjs | Password hashing and verification |
| dotenv | Environment configuration |
| Postman | API testing |
| nodemon | Optional development server restart |

## Project Structure

```text
attendance-api/
├── models/
│   ├── Faculty.js
│   └── Attendance.js
├── middleware/
│   └── auth.js
├── .env                 # Local configuration (do not commit)
├── .gitignore           # Recommended
├── server.js
├── package.json
├── package-lock.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js (a supported LTS release) and npm
- MongoDB installed and running, or a MongoDB Atlas connection URI
- Postman for testing

### 1. Install dependencies

Open a terminal in the `attendance-api` directory:

```bash
npm install
```

If setting up the project from scratch, install the required packages:

```bash
npm install express mongoose jsonwebtoken bcryptjs dotenv
npm install --save-dev nodemon
```

### 2. Configure environment variables

Create a `.env` file in the project root:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/attendanceDB
JWT_SECRET=replace_with_your_random_secret
```

Generate a private random secret using:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Replace the placeholder with the generated value. Keep your existing MongoDB URI if it is already configured.

Add the following to `.gitignore`:

```gitignore
node_modules/
.env
```

### 3. Start the server

```bash
node server.js
```

For development with automatic restarts:

```bash
npx nodemon server.js
```

Expected terminal output:

```text
MongoDB Connected
Server running on port 5000
```

Base URL: `http://localhost:5000`

## API Reference

| Method | Endpoint | Authentication |
| --- | --- | --- |
| GET | `/` | No |
| POST | `/api/register` | No |
| POST | `/api/login` | No |
| POST | `/api/attendance/mark` | Bearer token |
| GET | `/api/attendance/today` | Bearer token |
| GET | `/api/attendance/date?date=YYYY-MM-DD` | Bearer token |

### 1. Register Faculty

`POST /api/register`

Header: `Content-Type: application/json`

Request body:

```json
{
  "name": "Rahul Patel",
  "email": "rahul@gmail.com",
  "password": "Rahul@123"
}
```

Response — `201 Created`:

```json
{
  "message": "Faculty registered successfully"
}
```

### 2. Faculty Login

`POST /api/login`

Header: `Content-Type: application/json`

Request body:

```json
{
  "email": "rahul@gmail.com",
  "password": "Rahul@123"
}
```

Response — `200 OK`:

```json
{
  "message": "Login successful",
  "token": "<your-jwt-token>"
}
```

The JWT expires after one day. Copy the actual token value from the response.

### Authentication for protected routes

Send the following HTTP header with every attendance request:

```http
Authorization: Bearer <your-jwt-token>
```

In Postman, select **Authorization → Bearer Token** and paste only the token value. Postman adds the `Bearer` prefix automatically.

### 3. Mark Attendance

`POST /api/attendance/mark`

Authentication required. No request body is needed. The server determines the faculty ID from the JWT and records the current date and check-in time.

Response — `201 Created` (illustrative, additional fields may be returned):

```json
{
  "message": "Attendance marked successfully",
  "attendance": {
    "facultyId": "<faculty-id>",
    "date": "2026-12-12",
    "status": "Present",
    "checkIn": "2026-12-12T07:05:46.000Z"
  }
}
```

A second check-in on the same date returns `400 Bad Request` with the message `Attendance already marked today`.

### 4. Get Today's Attendance

`GET /api/attendance/today`

Authentication required. No request body is needed.

Response — `200 OK` (illustrative):

```json
{
  "message": "Today's attendance",
  "attendance": {
    "facultyId": "<faculty-id>",
    "date": "2026-12-12",
    "status": "Present"
  }
}
```

Returns `404 Not Found` if attendance has not been marked today.

### 5. Get Attendance by Date

`GET /api/attendance/date?date=2026-12-12`

Authentication required. No request body is needed.

| Query parameter | Required | Format |
| --- | --- | --- |
| `date` | Yes | `YYYY-MM-DD` |

Response — `200 OK` (illustrative):

```json
{
  "message": "Attendance found",
  "attendance": {
    "facultyId": "<faculty-id>",
    "date": "2026-12-12",
    "status": "Present"
  }
}
```

Use a date for which attendance exists. Missing dates return `400`; dates without matching records return `404`.

## Database Models

### Faculty

| Field | Type | Description |
| --- | --- | --- |
| `_id` | ObjectId | Unique faculty identifier |
| `name` | String | Faculty name |
| `email` | String | Unique email address |
| `password` | String | bcrypt password hash |
| `createdAt`, `updatedAt` | Date | Automatic timestamps |

### Attendance

| Field | Type | Description |
| --- | --- | --- |
| `_id` | ObjectId | Unique attendance identifier |
| `facultyId` | ObjectId | Reference to Faculty |
| `date` | String | Attendance date in IST |
| `status` | String | Present or Absent (default: Present) |
| `checkIn` | Date | Check-in timestamp |
| `createdAt`, `updatedAt` | Date | Automatic timestamps |

A compound unique index on `facultyId` and `date` prevents duplicate daily attendance records. One faculty member can have multiple attendance records on different dates.

## Application Workflow

```mermaid
flowchart TD
    A[Faculty registration] --> B[Hash password and save to MongoDB]
    B --> C[Faculty login]
    C --> D{Credentials valid?}
    D -->|No| E[401 Unauthorized]
    D -->|Yes| F[Generate JWT]
    F --> G[Protected attendance request]
    G --> H{JWT valid?}
    H -->|No| E
    H -->|Yes| I[Mark or retrieve own attendance]
    I --> J[(MongoDB)]
```

## HTTP Status Codes

| Code | Meaning |
| --- | --- |
| 200 | Request successful |
| 201 | Record created |
| 400 | Bad request or duplicate record |
| 401 | Missing or invalid authentication / invalid credentials |
| 404 | Attendance or route not found |
| 500 | Internal server error |

## Postman Testing

Test the endpoints in this order: register, login, mark attendance, retrieve today's attendance, then filter by date. Keep the server running throughout testing.

### Successful test results

The following results were confirmed during the practical:

| Test | Result |
| --- | --- |
| Faculty registration | 201 Created |
| Faculty login | 200 OK |
| Mark attendance | 201 Created |
| Get today's attendance | 200 OK |
| Date-based filtering | 200 OK |

### Additional verification checklist

- [ ] Duplicate attendance returns 400
- [ ] Incorrect login password returns 401
- [ ] Missing or invalid token returns 401
- [ ] Missing date parameter returns 400
- [ ] Date without an attendance record returns 404

## Troubleshooting

| Problem | Solution |
| --- | --- |
| `MODULE_NOT_FOUND` | Run `npm install`, check file paths and ensure the terminal is in the project directory. |
| `Cannot GET` or `Cannot POST` | Verify the HTTP method and endpoint, save `server.js` and restart the server. |
| MongoDB connection failure | Ensure MongoDB is running and check `MONGO_URI`. |
| `Token required` | Set Authorization to Bearer Token in Postman. |
| `Invalid or expired token` | Log in again, copy the complete token and check the JWT secret configuration. |
| `Attendance not found` | Check the date and use the same faculty account that marked attendance. |

## Security and Limitations

- Passwords are hashed using bcryptjs rather than stored in plaintext.
- Attendance routes verify JWTs and filter records by the authenticated faculty ID.
- Attendance is self-marked; the API does not automatically generate absent records or verify physical presence.
- This is an educational project, not a production-ready attendance system. Production deployment should add administrator-controlled registration, stronger input validation, rate limiting, HTTPS and token revocation or equivalent session controls.
- Never commit `.env`, real credentials or JWT tokens to GitHub.

## Future Enhancements

- Admin dashboard and role-based access control
- Automatic absence tracking and check-out functionality
- Monthly attendance reports and date-range filtering
- Attendance export to CSV or Excel
- Frontend integration and automated API tests

## Conclusion

This project demonstrates REST API development, MongoDB integration, password hashing, JWT authentication, middleware, protected routes and date-based attendance filtering using Node.js and Express.js.
