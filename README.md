# Employee Manager (COMP 3123 Assignment 2)

## Project

**Purpose:** A full stack employee management app. Users sign up, log in, and manage their own employees (add, view, edit, delete, search, and upload a profile picture). Each user can only see and change the employees they created.

**Technologies:** React (Vite), React Router, Axios, Node.js, Express, MongoDB with Mongoose, JWT, bcrypt, Helmet, express-rate-limit, express-validator, Multer, Winston, Docker and Docker Compose.

**Project structure:**

```
101549970_comp3123_assignment2_reactjs/
  backend/            Express API (routes, controllers, models, middleware, validators, utils)
  frontend/           React app (api, components, context, pages, utils)
  docker-compose.yml  Runs mongo, mongo-express, backend and frontend
  .env.example        Variables used by Docker Compose
```

**How the parts communicate:**

```
Browser (React app) --HTTP/JSON + JWT--> Express API --Mongoose--> MongoDB
```

The React app only talks to the Express API. MongoDB is only accessed by the backend. Mongo Express is a separate admin viewer.

## Installation and Running

### Option 1: Docker Compose

1. Clone the repository.
2. Copy `.env.example` to `.env` in the root folder and fill in the values.
3. Run `docker compose up --build`.
4. Open `http://localhost:3000`.

Services: frontend on port 3000, backend on port 5000, Mongo Express on port 8081. MongoDB is not exposed to the host machine. Only the backend and Mongo Express can reach it inside the Docker network.

### Option 2: Run locally without Docker

1. Start MongoDB locally.
2. Backend: `cd backend`, copy `.env.example` to `.env`, run `npm install`, then `npm run dev`.
3. Frontend: `cd frontend`, copy `.env.example` to `.env`, run `npm install`, then `npm run dev`.
4. Open `http://localhost:3000`.

### Testing the API

Import the Postman collection from this repository and send the requests in order: Signup, Login (copy the token), then the employee requests with the token as a Bearer token.

### Sample test credentials

| Username | Password |
|---|---|
| LandonS585 | Password123 |

These are test accounts only.

## Configuration

**Root `.env` (Docker Compose):**

| Variable | Purpose |
|---|---|
| JWT_SECRET | Secret used to sign JWTs |
| MONGODB_URI | MongoDB connection string (`mongodb://mongo:27017/comp3123_assignment2` in Docker) |
| PORT | Backend port (5000) |
| CORS_ORIGIN | The frontend address allowed to call the API (`http://localhost:3000`) |
| VITE_API_URL | Backend address the browser uses (`http://localhost:5000`) |
| ME_USERNAME, ME_PASSWORD | Login for Mongo Express |

**`backend/.env`:** `PORT`, `MONGODB_URI`, `JWT_SECRET`, `CORS_ORIGIN`.
**`frontend/.env`:** `VITE_API_URL`.

Real `.env` files are not committed. Use the `.env.example` files.

## API

Base paths: `/api/v1/user` and `/api/v1/emp`.

| Method | Endpoint | Auth | Status | Purpose |
|---|---|---|---|---|
| POST | /api/v1/user/signup | No | 201 | Register a user |
| POST | /api/v1/user/login | No | 200 | Log in and get a JWT |
| GET | /api/v1/emp/employees | Yes | 200 | List the user's employees |
| GET | /api/v1/emp/employees/search?department=&position= | Yes | 200 | Search the user's employees |
| POST | /api/v1/emp/employees | Yes | 201 | Create an employee (multipart/form-data) |
| GET | /api/v1/emp/employees/:eid | Yes | 200 | Get one employee |
| PUT | /api/v1/emp/employees/:eid | Yes | 200 | Update an employee (multipart/form-data) |
| DELETE | /api/v1/emp/employees?eid=xxx | Yes | 204 | Delete an employee |
| GET | /health | No | 200 | Health check |

**Search:** accepts `department`, `position` or both. The match is case-insensitive and partial. Special characters are escaped, and only the logged-in user's employees are searched. If neither is given, the API returns 400.

**Picture upload:** the field name is `profile_picture`. Allowed types are JPEG, PNG and WebP, with a maximum size of 2 MB. Files are saved with a random name in the `uploads` folder and served from `/uploads/<name>`. Wrong file types and files that are too large return 400. The old picture is deleted when it is replaced or when the employee is deleted. In Docker, pictures are stored in a named volume so they survive restarts.

**Status codes used:** 200, 201, 204, 400 (validation, bad id, bad file), 401 (missing, invalid or expired token, bad login), 403 (employee belongs to another user), 404 (not found), 409 (user already exists), 429 (rate limit), 500.

## Authentication and Authorization

- **Signup** validates the input, hashes the password with bcrypt and saves the user.
- **Login** accepts a username or an email with a password and returns a JWT that expires in 1 hour.
- **Frontend:** the token is saved in `localStorage` and an Axios request interceptor adds `Authorization: Bearer <token>` to every request. A response interceptor clears the token and redirects to `/login` on a 401. Protected routes redirect to `/login` when there is no token.
- **Authorization:** the auth middleware verifies the token and loads the user. The owner of an employee always comes from the token, never from the client. Every employee lookup, update and delete checks that `employee.user` matches the logged-in user, and returns 403 otherwise. Search and list queries are filtered by the user's id.

## Security

- **Password hashing:** bcrypt. Passwords are never returned or logged.
- **JWT:** signed with `JWT_SECRET`, with an expiry time.
- **Helmet:** sets security headers. `Cross-Origin-Resource-Policy` is set to `cross-origin` so the frontend can display uploaded images.
- **Rate limiting:** login and signup allow 10 requests per minute. The general `/api` limit is 1000 requests per 15 minutes. When exceeded, the API returns 429 and the UI shows a "too many requests" message.
- **Input validation:** express-validator on the backend (users, employees, ids and search query) and checks in the React forms.
- **CORS:** only the origin in `CORS_ORIGIN` is allowed.
- **File upload restrictions:** type and size limits, random file names, and authentication runs before the upload.
- **Environment variables:** secrets are kept in `.env` files that are not committed.

## Frontend

**Routes:** `/login`, `/signup`, `/employees` (list and search), `/employees/add`, `/employees/:id` (details), `/employees/:id/edit`, and a Not Found page for any other path. All `/employees` routes are protected.

**Main parts:** `AuthContext` (token state, login and logout), `ProtectedRoute`, `Navbar`, `EmployeeForm` (shared by add and edit), and the pages for each screen.

**State and session:** the token lives in React state and `localStorage`, so the user stays logged in after a refresh.

**Axios:** one shared instance (`src/api/axiosInstance.js`) uses `VITE_API_URL` as its base URL. The API calls are in separate files under `src/api`.

**Errors:** the UI shows friendly messages for validation errors, bad login, existing user, expired session, forbidden or missing employees, rate limiting, wrong file type, large files and network failure.

## Logging and Health Check

- **Logs:** written with Winston to the `backend/logs` folder, and also to the console. In Docker, use `docker compose logs backend`.
- **What is logged:** server start, each request (method, path and status), login attempts, successful operations, validation failures, authorization failures and errors.
- **What is excluded:** passwords, JWT secrets, full tokens and database credentials.
- **Health check:** `GET /health` returns `{ "status": "ok", "message": "API is running", "uptime_seconds": ..., "timestamp": ..., "database": "connected" }`. Docker Compose uses it as the backend health check.

## Known Limitations

- The JWT is stored in `localStorage`, which is readable by any script on the page, so an XSS bug could expose it. An httpOnly cookie would be safer.
- There is no refresh token. After 1 hour the user must log in again.
- The upload type check uses the file type reported by the browser. It does not inspect the file contents.
- Uploaded pictures are stored on local disk (a Docker volume), not in cloud storage.
- Mongo Express is included for development and marking only and should not be exposed in production.