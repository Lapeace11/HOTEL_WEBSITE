# Aurelia Hotel API

Express and MongoDB API for the hotel website. The backend runs as a Node.js service on Render.

## Local development

1. Install Node.js 20.19 or later.
2. From the repository root, run `npm install`.
3. Copy `.env.example` to `.env` and set `MONGODB_URI` and a private `JWT_SECRET` of at least 32 characters.
4. Run `npm run dev:backend` from the repository root, or `npm run dev` from this directory.
5. Check `http://localhost:5000/api/health` for database readiness.

## Environment settings

| Variable | Required | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | Yes | MongoDB Atlas connection string with a database name. Booking transactions require replica set support. |
| `JWT_SECRET` | Yes | Private signing secret of at least 32 characters. |
| `NODE_ENV` | No | `development`, `test`, or `production`; defaults to `development`. |
| `PORT` | No | HTTP port; defaults to `5000`. Render supplies this value. |
| `JWT_EXPIRES_IN` | No | Session lifetime; defaults to `7d`. |
| `GOOGLE_CLIENT_ID` | No | Google OAuth Web Client ID. Leave blank to disable Google sign-in. |
| `CORS_ORIGIN` | Production | Exact frontend origins, comma-separated, without trailing slashes. |

## Deploy to Render

Set the service Root Directory to `Hotel_Aurelia` when the connected repository is `HOTEL_WEBSITE`. Use `npm install` as the Build Command and `npm run start:backend` as the Start Command. Set `MONGODB_URI`, `JWT_SECRET`, `CORS_ORIGIN`, and `NODE_ENV=production` in the service environment.

Atlas only accepts connections from addresses in its Network Access IP access list. In Render, open the service's **Connect** menu, select **Outbound**, and add the listed IP ranges to the Atlas project. Also confirm that the MongoDB database user and URI database name are correct. Do not add a broad public range unless you knowingly accept that exposure.

Booking creation and confirmation use MongoDB transactions, so the cluster must support replica sets. Atlas clusters do.
### Google OAuth

Create a Google OAuth Web Client in Google Cloud Console. Add local frontend origins (`http://localhost:5173`) and the deployed Vercel origin as authorized JavaScript origins. The GIS popup flow does not use redirect URIs. Set its Client ID in both frontend and backend environments; no client secret is needed for this ID-token verification flow. The browser sends the Google ID token to `POST /auth/google`; the backend verifies the signature, audience, issuer, expiration, and verified email before issuing the application's JWT. To link Google to an existing password account, submit the Google credential, account email, and current password to `POST /auth/google/link`; Google identities are never attached to existing accounts based on email alone. Public OAuth sign-up always retains the customer role.

The backend validates required environment variables before connecting, loads `backend/.env` in local development, and exposes `/api/health/live` for process liveness and `/api/health` for database readiness. MongoDB connection events are logged without printing credentials.

To grant administrator access, first register a user, then promote that user's `role` to `admin` through a trusted MongoDB administration tool. Public registration always creates a customer account; never promote users based on client-submitted fields.

## API

All routes are prefixed with `/api`. Successful responses use named objects such as `{ "user": ... }`, `{ "rooms": [...] }`, or `{ "booking": ... }`. Errors return `{ "message": "..." }`.

### Authentication

- `POST /auth/register` â€” JSON `{ "name", "email", "password" }`; creates a customer and returns `{ "user", "token" }`.
- `POST /auth/login` â€” JSON `{ "email", "password" }`; returns `{ "user", "token" }`.
- `POST /auth/google` â€” JSON `{ "credential" }` containing the Google Identity Services ID token; returns `{ "user", "token" }`.
- `POST /auth/google/link` â€” JSON `{ "credential", "email", "password" }`; links a verified Google identity only after validating the existing account password and returns `{ "user", "token" }`.
- `GET /auth/me` â€” authenticated; returns `{ "user" }`.

Send protected requests with `Authorization: Bearer <token>`.

### Rooms

- `GET /rooms` â€” returns `{ "rooms": [...] }`.
- `GET /rooms/availability?checkIn=YYYY-MM-DD&checkOut=YYYY-MM-DD&guests=2` â€” public search; returns matching available `{ "rooms": [...] }`. Availability can change before booking, so the booking endpoint always checks again.
- `GET /rooms/:id` â€” returns `{ "room" }`.
- `POST /rooms`, `PUT /rooms/:id`, `DELETE /rooms/:id` â€” administrator only.
- Room fields: `name`, `description`, `price`, `images`, `capacity`, `facilities`, and `roomType`.
- Deleting a room with booking history is rejected to preserve reservation records.

### Contact

- `POST /contact` â€” JSON `{ "name", "email", "subject", "message" }`; validates and stores the inquiry.
- `GET /contact` â€” administrator only; returns the latest 200 inquiries.
- `GET /users` â€” administrator only; returns up to 500 users without password hashes.

Contact submissions are stored in MongoDB for administrators to review; outbound email delivery is not configured.

### Bookings

- `POST /bookings` â€” authenticated JSON `{ "room", "checkIn", "checkOut", "guests" }`, where dates use `YYYY-MM-DD`; returns a confirmed `{ "booking" }`.
- `GET /bookings/my-bookings` â€” authenticated; returns `{ "bookings": [...] }`.
- `GET /bookings` â€” administrator only; returns `{ "bookings": [...] }`.
- `PATCH /bookings/:id/cancel` â€” booking owner only; cancellation is allowed before check-in while pending or confirmed.
- `PATCH /bookings/:id/status` â€” administrator only; JSON `{ "status": "pending|confirmed|cancelled|completed" }`. A transition to confirmed re-checks availability.

Each booking is for one room. The API derives reservation prices from the current room price and stay length. Overlapping confirmed bookings are prevented inside MongoDB transactions; cancelled bookings do not block dates.
