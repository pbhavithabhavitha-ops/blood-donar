# BloodLink

BloodLink is a static frontend for finding blood donors and broadcasting emergency requests, backed by an Express, MongoDB, and JWT API.

## Stack

- Node.js and Express
- MongoDB with Mongoose
- JWT authentication and bcryptjs password hashing
- express-validator, CORS, and morgan

## Setup

1. Install MongoDB locally or create a MongoDB Atlas database.
2. Open a terminal in `backend` and install dependencies:

```powershell
npm install
```

3. Copy `backend/.env.example` to `backend/.env` and set `MONGODB_URI` and a long random `JWT_SECRET`.
4. Start the API:

```powershell
npm run dev
```

The API runs at `http://localhost:5000`. The static frontend can be opened directly or served from a local static server such as VS Code Live Server. `CLIENT_URL` must include that origin when using a browser server.

## API

- `GET /api/health`
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `POST /api/donors`, `GET /api/donors`, `GET /api/donors/search`, `GET /api/donors/:id`
- `PUT /api/donors/:id`, `DELETE /api/donors/:id`
- `POST /api/requests`, `GET /api/requests`, `GET /api/requests/:id`
- `PUT /api/requests/:id`, `DELETE /api/requests/:id`

Protected endpoints expect `Authorization: Bearer <token>`. Donor and emergency creation accept anonymous submissions because the existing frontend has no login form; authenticated submissions are associated with the logged-in user and protected updates/deletes enforce ownership.

All responses use `{ success, message, data }` where applicable. List endpoints also return pagination metadata.

## Frontend integration

`js/api.js` centralizes calls to `http://localhost:5000/api`. Set `window.BLOODLINK_API_URL` before loading it to use another API URL. Donor registration, donor search, and the emergency live feed use MongoDB when the API is reachable and retain the existing localStorage behavior as an offline fallback.

## Testing

With MongoDB running and the API started, verify the health endpoint first, then register/login a user and exercise donor and request CRUD using Postman, Thunder Client, or curl. The current shell does not expose `node` on `PATH`, so automated runtime checks must be run from a terminal where Node.js is installed.
