# Blood Donor Finder - Highly Scalable Backend

This is a production-ready, highly scalable Node.js backend built for the Blood Donor Finder application. It supports real-time matching, geospatial donor search, scalable database architecture, robust JWT authentication, rate limiting, and extensive error handling.

## 1. Technology Stack
- **Runtime Environment:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB (via Mongoose)
- **Authentication:** JWT (JSON Web Tokens)
- **Security:** Helmet, CORS, Express Rate Limit, bcryptjs
- **Validation:** Joi
- **Logging:** Morgan

## 2. Folder Structure
The codebase uses a clean, enterprise-grade architecture:
- `/config` - Database and environment configuration.
- `/controllers` - Thin controllers handling API logic and routing payloads.
- `/services` - Independent business logic (e.g. matching logic, donor operations) built for reusability and future microservice migration.
- `/models` - Scalable Mongoose models with 2dsphere indexing for geospatial queries.
- `/routes` - Versioned API endpoints (v1).
- `/middleware` - Custom middleware for role-based access, error handling, rate-limiting, and validation.
- `/utils` - Custom `ApiResponse`, `ApiError`, and `asyncHandler` utilities.

## 3. Installation Instructions

1. Clone the repository and navigate into the `backend/` folder.
2. Install dependencies:
   ```bash
   npm install
   ```

## 4. Environment Variable Setup

Copy the example environment file and configure it:
```bash
cp .env.example .env
```
Ensure that `MONGODB_URI` points to a valid local or cloud MongoDB cluster. Update `JWT_SECRET` for security.

## 5. How to run the development server

To start the server in development mode (auto-restarts on changes):
```bash
npm run dev
```
To run the server in production mode:
```bash
npm start
```

## 6. API Endpoint Documentation

Base API Route: `/api/v1`

### Authentication (`/auth`)
- `POST /auth/register` - Register a new user or donor.
- `POST /auth/login` - Login to receive a JWT.
- `GET /auth/me` - Get current authenticated user details.
- `POST /auth/logout` - Logout the user.

### Donors (`/donors`)
- `GET /donors` - Retrieve donors with extensive filtering (pagination, city, bloodGroup).
- `POST /donors` - Register a new donor (supports authenticated and unauthenticated registration).
- `GET /donors/:id` - Get specific donor details.
- `PATCH /donors/:id` - Update donor profile.
- `DELETE /donors/:id` - Remove donor.

### Blood Requests (`/blood-requests`)
- `GET /blood-requests` - List all active blood requests.
- `POST /blood-requests` - Create a new emergency blood request (triggers smart matching).
- `GET /blood-requests/:id` - View request.
- `PATCH /blood-requests/:id` - Update request.
- `PATCH /blood-requests/:id/cancel` - Cancel a request.

### Search (`/search`)
- `GET /search/donors` - Advanced geospatial search supporting `lat`, `lng`, `radius`.

### Admin (`/admin`)
- `GET /admin/dashboard` - Dashboard statistics.
- `GET /admin/users` - View all users.
- `PATCH /admin/users/:id/status` - Activate/Deactivate users.

### Analytics (`/analytics`)
- `GET /analytics/overview` - Statistical aggregations of donors and requests.

## 7. Connecting Frontend to Backend

The frontend `api.js` has been thoroughly updated to map directly to this versioned v1 API.

To run the frontend:
1. Ensure the backend server is running on port 5000 (`http://localhost:5000/api/v1`).
2. Open the frontend HTML files directly or host them using a simple live server. The `api.js` client defaults to the local backend URL and correctly handles data mapping.

## 8. Deployment Preparation

- **Database:** Ensure MongoDB Atlas (or equivalent) URI is used in the `.env` on your server.
- **Stateless:** The server handles auth statelessly (JWT). It is load-balancer ready.
- **Environment:** Always set `NODE_ENV=production` before deployment.
