# FoodTracker

FoodTracker is a platform food management application built to help people organize food at home and reduce food waste. It includes a React frontend and a Node.js/Express API backed by MongoDB.

## Features

- User registration, login, and role-based admin access
- Separate superadmin dashboard for managing admin accounts
- Food inventory with product quantities, storage locations, and expiration status
- Recipe catalogue with search and favourites
- Recipe suggestions based on available inventory, with optional AI-written explanations
- Weekly meal planning for breakfast, lunch, dinner, and snacks
- Shopping lists generated from planned meals, with available inventory subtracted
- Food waste records and statistics
- Dashboards and charts using Recharts
- Existing task management features

## Tech stack

- React, Vite, Tailwind CSS, and Recharts
- Node.js and Express.js
- MongoDB and Mongoose
- JWT authentication

## Requirements

- Node.js 18 or newer and npm
- MongoDB running locally, or a MongoDB connection URI
- Git (to clone the repository)

## Get the project

Clone the repository, then open the project folder in your terminal or code editor:

```bash
git clone <your-repository-url>
cd FoodTracker
```

## Configure the backend

Create a file named `backend/.env` with the following values. Replace the example values with your own local configuration:

```env
PORT=8000
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb://127.0.0.1:27017/foodtracker
JWT_SECRET=replace-this-with-a-long-random-secret

# Optional: users with this invite code can register as admins.
ADMIN_INVITE_TOKEN=replace-with-a-private-invite-code

# Optional: enables AI-written explanations for inventory-based recipe suggestions.
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini
```

Keep `backend/.env` private and do not commit it to GitHub. The API key and admin invite code should remain on the backend and should not be added to frontend code. Without `OPENAI_API_KEY`, inventory-based recipe matching still works, but explanations use the built-in text instead of AI.

If you use a hosted MongoDB database, replace `MONGO_URI` with its connection URI. Make sure the database is accessible from your computer.

Install backend dependencies and start the API:

```bash
cd backend
npm install
npm run dev
```

The API runs at `http://localhost:8000` by default. Keep this terminal open while using the app.

## Promote the first Superadmin

Use the backend script to promote an existing account. From the `backend` directory, run:

```bash
npm run promote:superadmin -- existing-account@example.com
```

The script asks you to type the account email again before changing anything. It updates only that account's role; the email, password, profile, and related data stay unchanged. Use an account you control. Public signup cannot create superadmin accounts.

## Configure and start the frontend

Open a second terminal at the project root, then run:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL Vite prints in the terminal. By default, it is `http://localhost:5173`.

The frontend API base URL is set in `frontend/src/utils/apiPaths.js` (`BASE_URL`). If you change the backend host or port, update that value to match.

## Create an account

Open the frontend URL and choose **Create Account**. New accounts are members by default. To register an admin account, enter the same `ADMIN_INVITE_TOKEN` value configured in `backend/.env` in the signup form. Keep that invite value private.

Public signup cannot create superadmin accounts. Promote an existing account with the backend script above.

## Superadmin API

These endpoints require a Bearer token belonging to a superadmin. They only target accounts whose role is `admin`:

- `GET /api/superadmin/admins` — list admin accounts
- `POST /api/superadmin/admins` — create an admin with `{ "name": "Admin Name", "email": "admin@example.com", "password": "a-secure-password" }`
- `PUT /api/superadmin/admins/:id` — edit `{ "name": "Updated Name", "email": "admin@example.com" }`; an optional `password` changes the password
- `PUT /api/superadmin/admins/:id/status` — activate or deactivate with `{ "isActive": true }` or `{ "isActive": false }`
- `DELETE /api/superadmin/admins/:id` — delete an admin account

## Project structure

```text
FoodTracker/
├── backend/
│   ├── config/          # MongoDB connection
│   ├── controllers/     # API logic
│   ├── middlewares/     # Authentication and uploads
│   ├── models/          # Mongoose schemas
│   ├── routes/          # Express API routes
│   ├── uploads/         # Uploaded profile images
│   └── server.js         # API entry point
├── frontend/
│   └── src/
│       ├── components/  # Shared UI and layouts
│       ├── context/     # User and authentication state
│       ├── pages/       # Application screens
│       └── utils/       # API paths and helpers
└── README.md
```

## Troubleshooting

- **MongoDB connection fails:** Check that MongoDB is running and that `MONGO_URI` is correct.
- **Frontend cannot reach the API:** Confirm the backend is running on port 8000 and `BASE_URL` in `frontend/src/utils/apiPaths.js` matches it.
- **CORS error:** Set `CLIENT_URL` to the exact frontend origin shown by Vite, then restart the backend.
- **Login says the token is invalid or expired:** Sign in again to get a fresh token.
- **AI explanations are unavailable:** Confirm `OPENAI_API_KEY` is set in `backend/.env`, then restart the backend. Recipe matching does not require this key.

## Development notes

Start the frontend and backend in separate terminals. Backend changes may restart automatically through Nodemon; Vite refreshes the frontend during development.
