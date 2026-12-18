# Campus Career Hub

A full-stack job and internship platform for students and fresh graduates in India, covering many fields rather than only IT.

## Features

- Browse, search and filter opportunities by type, field, city and work mode (filters are kept in the URL)
- Opportunity details with a link to the employer's own application page
- Student pages: sign up and login, profile, saved opportunities (stored in the database)
- Recruiter pages: sign up and login, dashboard, post, edit and delete listings
- Contact form stored in MongoDB
- Responsive layout, keyboard friendly, respects reduced-motion settings

## Tech stack

- **Frontend:** React, React Router, Vite, custom CSS
- **Backend:** Node.js, Express, Mongoose
- **Database:** MongoDB

## Project structure

```text
campus-career-hub/
├── Client/
│   └── src/
│       ├── components/   Navbar, footer, cards, shared UI
│       ├── context/      App data and auth state
│       ├── data/         Constants and image sources
│       ├── pages/        One file per page group
│       ├── services/     API client and service modules
│       └── utils/
└── Server/
    ├── config/           Database connection
    ├── controllers/      Request handling
    ├── middleware/       Error handling, id validation
    ├── Model/            Mongoose models
    ├── routes/           API routes
    ├── seed/             Optional demo data
    └── server.js
```

## Getting started

Requires Node.js and a MongoDB connection string (local or Atlas).

### Backend

```bash
cd Server
npm install
```

Create `Server/.env` from `Server/.env.example` and fill in `MONGO_URI` and `JWT_SECRET`. Generate a secret with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Then:

```bash
npm run dev
# optional demo listings (clearly marked as demo)
npm run seed
# give listings that have no owner to a recruiter account
npm run claim -- recruiter@example.com
```

### Frontend

```bash
cd Client
npm install
```

Create `Client/.env` from `Client/.env.example`, then:

```bash
npm run dev
```

### Tests

```bash
cd Server
npm test
```

Tests use an in-memory MongoDB (downloaded on first run), so they never touch your real database.

## API

Auth uses a JWT sent as `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | Health check |
| POST | `/api/auth/register` | Public | Create a student or recruiter account |
| POST | `/api/auth/login` | Public | Log in |
| GET, PATCH | `/api/auth/me` | Signed in | Read or update own profile |
| GET | `/api/opportunities` | Public | List with filters `type`, `domain`, `mode`, `location`, `q` and paging `page`, `limit` |
| GET | `/api/opportunities/filters` | Public | Values for filter dropdowns |
| GET | `/api/opportunities/:id` | Public | One opportunity |
| GET | `/api/opportunities/mine` | Recruiter | Own listings |
| POST | `/api/opportunities` | Recruiter | Create a listing |
| PATCH, DELETE | `/api/opportunities/:id` | Owner | Update or delete a listing |
| GET | `/api/saved`, `/api/saved/ids` | Student | Saved opportunities |
| POST, DELETE | `/api/saved/:opportunityId` | Student | Save or unsave |
| POST | `/api/contact` | Public | Store a contact message |

## Security

- Passwords hashed with bcrypt, JWT sessions, generic login errors
- Role checks on every write route and ownership checks on update and delete
- Helmet, restricted CORS, request size limit, input whitelisting and validation
- Rate limits: general API, strict on login, registration and contact

## Status

Portfolio project in development.

- Working: authentication and roles, opportunity CRUD with ownership, search, filters and pagination, saved opportunities, student profile, contact form, automated API tests
- Planned: deployment, CI, richer recruiter tools

## Run from the repo root

```bash
npm run install:all   # installs Server and Client packages
npm run dev:server    # backend on http://localhost:5000
npm run dev:client    # frontend on http://localhost:5173
npm test              # backend API tests
```

## Deployment

The frontend is a static Vite app (Vercel). The backend is an Express server (Render, Railway or any Node host) that talks to MongoDB Atlas.

### 1. Backend (Render)

1. New Web Service from this GitHub repo, **Root Directory** `Server`.
2. Build command `npm install`, start command `npm start`.
3. Environment variables: `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `NODE_ENV=production`, and `CLIENT_URL` (your Vercel URL, no trailing slash).
4. In MongoDB Atlas, allow the host in **Network Access**.
5. Check `https://<your-backend>/api/health` returns `{"status":"ok"}`.

### 2. Frontend (Vercel)

1. Import the repo, **Root Directory** `Client`, framework preset Vite.
2. Environment variable `VITE_API_BASE_URL` = your backend URL (no trailing slash). It is baked in at build time, so redeploy after changing it.
3. `Client/vercel.json` already rewrites all routes to `index.html`, so page refreshes on `/jobs` and similar routes work.

Never commit `.env` files or paste secrets into issues or chats.
