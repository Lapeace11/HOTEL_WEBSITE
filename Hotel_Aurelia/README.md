# Aurelia Grand Hotel

Hotel booking website with a React and Vite frontend and an Express API backed by MongoDB.

## Project layout

- `frontend/` is a self-contained React and Vite app for frontend deployment.
- `backend/` contains the Express API, database configuration, and data models.

## Local development

1. Install Node.js 20.19 or later.
2. Run `npm install` from the repository root for the full project, or from `frontend/` to install frontend dependencies alone.
3. Copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_URL` if the API is not running at `http://localhost:5000/api`.
4. Configure `backend/.env` using `backend/.env.example`.
5. Start the API with `npm run dev:backend` from the repository root and the frontend with `npm run dev` from `frontend/`.
6. Open `http://localhost:5173`.

## Deploy the frontend to Vercel

Set Vercel's Root Directory to `Hotel_Aurelia/frontend` when the connected Git repository is the parent `HOTEL_WEBSITE` folder. If `Hotel_Aurelia` itself is the connected repository, use `frontend`.

The frontend directory contains its own `package.json`, `vercel.json`, and Vite configuration. Vercel installs with `npm install`, builds with `npm run build`, and publishes `dist`.

Set these environment variables in the frontend Vercel project before deploying:

- `VITE_API_URL`: the deployed backend URL ending in `/api`, such as `https://your-api.example.com/api`.
- `VITE_GOOGLE_CLIENT_ID`: optional Google OAuth Web Client ID. Set the same ID as `GOOGLE_CLIENT_ID` on the backend.

Vite embeds `VITE_` variables at build time, so redeploy after changing them. The backend must allow the deployed frontend origin in its `CORS_ORIGIN` setting.

## Deploy the backend

Deploy `Hotel_Aurelia/backend` as a separate Vercel project when the connected Git repository is the parent folder. Configure `MONGODB_URI`, `JWT_SECRET`, `CORS_ORIGIN`, and any OAuth settings in that project's environment variables. Booking transactions require a MongoDB replica set; Atlas provides one.

Never commit `.env` files or production secrets. See [backend/README.md](./backend/README.md) for API setup and operations.
