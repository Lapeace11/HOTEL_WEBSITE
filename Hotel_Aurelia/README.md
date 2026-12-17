# Aurelia Grand Hotel

Hotel booking website with a React frontend and an Express API backed by MongoDB.

## Project layout

- `frontend/` is a standalone React and Vite app deployed to Vercel.
- `backend/` is the Express API deployed to Render.

## Local development

1. Install Node.js 20.19 or later.
2. From the repository root, run `npm install` for the backend workspace.
3. Copy `backend/.env.example` to `backend/.env` and configure MongoDB and JWT settings.
4. Copy `frontend/.env.example` to `frontend/.env` if you need to change the local API URL.
5. Run `npm run dev:backend` from the repository root and `npm run dev` from `frontend/` in separate terminals.
6. Open `http://localhost:5173`. The API readiness check is `http://localhost:5000/api/health`.

## Deploy the frontend to Vercel

Set the Vercel Root Directory to `Hotel_Aurelia/frontend` when the connected Git repository is `HOTEL_WEBSITE`. Vercel installs the frontend dependencies, runs `npm run build`, and publishes `dist`.

Set `VITE_API_URL` to the public backend URL ending in `/api`. Set `VITE_GOOGLE_CLIENT_ID` only if Google sign-in is enabled. These values are embedded in the browser bundle, so do not put secrets in them. Redeploy after changing Vercel environment variables.

## Deploy the backend to Render

Set Render's Root Directory to `Hotel_Aurelia`, Build Command to `npm install`, and Start Command to `npm run start:backend`. Configure `MONGODB_URI`, `JWT_SECRET`, `CORS_ORIGIN`, and `NODE_ENV=production` in the Render service environment. Set `CORS_ORIGIN` to the exact public frontend origin, without a path or trailing slash.

For MongoDB Atlas, add the Render service's outbound IP ranges to the Atlas project's Network Access IP access list. Get the current ranges from the Render service's Connect menu under Outbound. The database user must have access to the database named in `MONGODB_URI`. Atlas clusters support the replica set transactions used by bookings.

Never commit `.env` files or production credentials. See [backend/README.md](./backend/README.md) for backend configuration.
