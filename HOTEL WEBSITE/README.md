# Aurelia Grand Hotel

MERN hotel booking project managed as an npm workspace:

- `src/` — React and Vite frontend.
- `backend/src/` — Express API, organized into config, controllers, middleware, models, routes, and utilities.
- `backend/test/` — Node.js test suite.

## Requirements

- Node.js 20.19 or later
- npm
- MongoDB Atlas or a local MongoDB replica set (booking transactions require replica set support)

## Local setup

1. Run `npm install` from the repository root.
2. Copy `backend/.env.example` to `backend/.env` and fill in `MONGODB_URI` and a private `JWT_SECRET` (at least 32 characters). The example documents each backend setting; `GOOGLE_CLIENT_ID` is optional.
3. Copy the root `.env.example` to the root `.env` to set frontend values such as `VITE_API_URL`. Keep frontend and backend settings in their respective `.env` files.
4. For Google sign-in, configure the same OAuth Web Client ID as `VITE_GOOGLE_CLIENT_ID` in the frontend `.env` and `GOOGLE_CLIENT_ID` in `backend/.env`.
5. Run `npm run dev:backend` and `npm run dev` in separate terminals.
6. Open `http://localhost:5173`. Check backend readiness at `http://localhost:5000/api/health`.

Useful npm commands:

- `npm test` — run backend tests.
- `npm run build` — build the frontend.
- `npm run start:backend` — start the API without watch mode.

## MongoDB Atlas configuration

1. Create a MongoDB Atlas cluster and a database user with a strong password.
2. Configure Atlas Network Access to allow the deployed API service to connect. Avoid broad public access when a narrower rule is possible.
3. Copy the Atlas connection string into `backend/.env` as `MONGODB_URI`. Replace its placeholders, URL-encode special characters in the username/password, and include a database name.
4. Set a unique `JWT_SECRET`, `CORS_ORIGIN`, and `NODE_ENV` for each environment. See [backend/README.md](./backend/README.md) for all backend settings and deployment configuration.

Never commit `.env` files or real connection strings. The committed example files contain placeholders only. Rotate any MongoDB credential that has previously been shared or committed.

## Deployment

1. Create a MongoDB Atlas database. Production booking transactions require a replica set (Atlas provides one).
2. Deploy the backend to Render from the repository root with build command `npm install` and start command `npm run start:backend`. Configure `MONGODB_URI`, `JWT_SECRET`, `CORS_ORIGIN`, and `NODE_ENV=production` in Render. Use `/api/health` as its health check path.
3. Import the repository into Vercel with the repository root as the project root. `vercel.json` configures the Vite build and `dist` output. Set `VITE_API_URL` to the Render API URL plus `/api`.
4. For Google sign-in, configure the same OAuth Web Client ID in Render as `GOOGLE_CLIENT_ID` and Vercel as `VITE_GOOGLE_CLIENT_ID`. Add the Vercel production origin to the OAuth client's authorized JavaScript origins and to the backend's `CORS_ORIGIN`.

More API and operations details are in [backend/README.md](./backend/README.md).
