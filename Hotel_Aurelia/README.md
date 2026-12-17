# Aurelia Grand Hotel

Hotel booking website with a React and Vite frontend and an Express API backed by MongoDB.

## Project layout

- `frontend/src/` contains the React application.
- `backend/src/` contains the API, database configuration, and data models.
- `backend/api/` adapts the API for Vercel serverless functions.

## Local development

1. Install Node.js 20.19 or later.
2. Run `npm install` from the repository root.
3. Copy `.env.example` to `.env` and set `VITE_API_URL` if the API is not running at `http://localhost:5000/api`.
4. Configure `backend/.env` using `backend/.env.example`.
5. Start the API with `npm run dev:backend` and the frontend with `npm run dev` in separate terminals.
6. Open `http://localhost:5173`.

## Deploy the frontend to Vercel

Create a Vercel project with `Hotel_Aurelia` as its Root Directory. The checked-in `vercel.json` runs `npm install`, builds with `npm run build`, and publishes `dist`.

Set these frontend environment variables in Vercel before deploying:

- `VITE_API_URL`: the deployed backend URL ending in `/api`, such as `https://your-api.example.com/api`.
- `VITE_GOOGLE_CLIENT_ID`: optional Google OAuth Web Client ID. Set the same ID as `GOOGLE_CLIENT_ID` on the backend.

Vite embeds `VITE_` variables at build time, so redeploy after changing them. The backend must allow the deployed frontend origin in its `CORS_ORIGIN` setting.

## Deploy the backend

Deploy the `backend` directory as a separate Vercel project with Root Directory set to `backend`. Configure `MONGODB_URI`, `JWT_SECRET`, `CORS_ORIGIN`, and any OAuth settings in the backend project's environment variables. Booking transactions require a MongoDB replica set; Atlas provides one.

Never commit `.env` files or production secrets. See [backend/README.md](./backend/README.md) for API setup and operations.

