# Aurelia Hotel API

Express and MongoDB API for the hotel website. The backend is organized by responsibility under `src/`: configuration, controllers, middleware, models, routes, and utilities. `api/[...path].js` adapts the Express application to Vercel's serverless function runtime. The same application can also run as a local HTTP server.

## Local development

1. Install Node.js 20.19 or later.
2. From the project root, run `npm install` once. The root npm workspace installs frontend and backend dependencies from their respective package manifests.
3. Copy `backend/.env.example` to `backend/.env` and configure the backend values below. The API reads this file when started with the workspace scripts.
4. To enable Google sign-in, set the same Google OAuth Web Client ID in `backend/.env` as `GOOGLE_CLIENT_ID` and in the root `.env` as `VITE_GOOGLE_CLIENT_ID`. Google login remains disabled until configured.
5. In one terminal run `npm run dev:backend`; in another run `npm run dev`.
6. Run `npm test` for the backend checks and check `http://localhost:5000/api/health`.

### Backend environment settings

| Variable | Required | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | Yes | MongoDB connection string. Booking transactions require a replica set, such as MongoDB Atlas. |
| `JWT_SECRET` | Yes | Private signing secret of at least 32 characters. |
| `NODE_ENV` | No | `development`, `test`, or `production`; defaults to `development`. |
| `PORT` | No | HTTP listening port; defaults to `5000`. |
| `JWT_EXPIRES_IN` | No | Session-token lifetime, e.g. `15m`, `1h`, or `7d`; defaults to `7d`. |
| `GOOGLE_CLIENT_ID` | No | Google OAuth Web Client ID. Leave blank to disable Google sign-in. |
| `CORS_ORIGIN` | Production | Allowed frontend origins, comma-separated, with no trailing slash. Local development defaults to `http://localhost:5173`. |
| `MONGODB_SERVER_SELECTION_TIMEOUT_MS` | No | MongoDB connection timeout from 1000 to 120000 ms; defaults to `10000`. |

Set these same backend variables in the backend hosting provider's environment settings for deployment; do not upload or commit `.env` files.

The local MongoDB server must be running as a replica set, or use a MongoDB Atlas connection string. Booking creation and confirming reservations use MongoDB transactions, so the database must support transactions. The example URI uses placeholders; encode special characters in the database username and password using percent-encoding.

## Deploy the backend to Vercel

Create a separate Vercel project for the backend and set its Root Directory to `Hotel_Aurelia/backend` (the `backend` folder in this repository). Vercel discovers `api/[...path].js` as the catch-all API function; no long-running server process is required.

Add these environment variables to the backend Vercel project:

- `MONGODB_URI`: MongoDB Atlas connection string. Configure database-user permissions and Atlas network access for the deployment.
- `JWT_SECRET`: private random value of at least 32 characters.
- `CORS_ORIGIN`: exact public frontend origin, including `https://` and without a trailing slash. Multiple origins may be comma-separated.
- `GOOGLE_CLIENT_ID`: Google OAuth Web Client ID matching the frontend's `VITE_GOOGLE_CLIENT_ID`.
- `NODE_ENV`: `production`.

The function establishes one reusable Mongoose connection per warm function instance and connects on demand before database-backed routes. The liveness endpoint does not require a database connection. Set the frontend Vercel project's `VITE_API_URL` to the backend Vercel URL plus `/api`; keep the frontend and backend OAuth client IDs aligned. Do not commit `.env` files.

The login and contact rate limits use an in-memory store and are therefore scoped to each serverless instance. Use a shared rate-limit store or an edge/WAF policy if global limits across instances are required.

### Google OAuth

Create a Google OAuth Web Client in Google Cloud Console. Add local frontend origins (`http://localhost:5173`) and the deployed Vercel origin as authorized JavaScript origins. The GIS popup flow does not use redirect URIs. Set its Client ID in both frontend and backend environments; no client secret is needed for this ID-token verification flow. The browser sends the Google ID token to `POST /auth/google`; the backend verifies the signature, audience, issuer, expiration, and verified email before issuing the application's JWT. To link Google to an existing password account, submit the Google credential, account email, and current password to `POST /auth/google/link`; Google identities are never attached to existing accounts based on email alone. Public OAuth sign-up always retains the customer role.

The backend validates required environment variables before connecting, loads `backend/.env` in local development, exposes `/api/health/live` for process liveness and `/api/health` for database readiness, and reuses a Mongoose connection across warm serverless invocations. MongoDB connection events are logged without printing credentials.

To grant administrator access, first register a user, then promote that user's `role` to `admin` through a trusted MongoDB administration tool. Public registration always creates a customer account; never promote users based on client-submitted fields.

## API

All routes are prefixed with `/api`. Successful responses use named objects such as `{ "user": ... }`, `{ "rooms": [...] }`, or `{ "booking": ... }`. Errors return `{ "message": "..." }`.

### Authentication

- `POST /auth/register` — JSON `{ "name", "email", "password" }`; creates a customer and returns `{ "user", "token" }`.
- `POST /auth/login` — JSON `{ "email", "password" }`; returns `{ "user", "token" }`.
- `POST /auth/google` — JSON `{ "credential" }` containing the Google Identity Services ID token; returns `{ "user", "token" }`.
- `POST /auth/google/link` — JSON `{ "credential", "email", "password" }`; links a verified Google identity only after validating the existing account password and returns `{ "user", "token" }`.
- `GET /auth/me` — authenticated; returns `{ "user" }`.

Send protected requests with `Authorization: Bearer <token>`.

### Rooms

- `GET /rooms` — returns `{ "rooms": [...] }`.
- `GET /rooms/availability?checkIn=YYYY-MM-DD&checkOut=YYYY-MM-DD&guests=2` — public search; returns matching available `{ "rooms": [...] }`. Availability can change before booking, so the booking endpoint always checks again.
- `GET /rooms/:id` — returns `{ "room" }`.
- `POST /rooms`, `PUT /rooms/:id`, `DELETE /rooms/:id` — administrator only.
- Room fields: `name`, `description`, `price`, `images`, `capacity`, `facilities`, and `roomType`.
- Deleting a room with booking history is rejected to preserve reservation records.

### Contact

- `POST /contact` — JSON `{ "name", "email", "subject", "message" }`; validates and stores the inquiry.
- `GET /contact` — administrator only; returns the latest 200 inquiries.
- `GET /users` — administrator only; returns up to 500 users without password hashes.

Contact submissions are stored in MongoDB for administrators to review; outbound email delivery is not configured.

### Bookings

- `POST /bookings` — authenticated JSON `{ "room", "checkIn", "checkOut", "guests" }`, where dates use `YYYY-MM-DD`; returns a confirmed `{ "booking" }`.
- `GET /bookings/my-bookings` — authenticated; returns `{ "bookings": [...] }`.
- `GET /bookings` — administrator only; returns `{ "bookings": [...] }`.
- `PATCH /bookings/:id/cancel` — booking owner only; cancellation is allowed before check-in while pending or confirmed.
- `PATCH /bookings/:id/status` — administrator only; JSON `{ "status": "pending|confirmed|cancelled|completed" }`. A transition to confirmed re-checks availability.

Each booking is for one room. The API derives reservation prices from the current room price and stay length. Overlapping confirmed bookings are prevented inside MongoDB transactions; cancelled bookings do not block dates.
