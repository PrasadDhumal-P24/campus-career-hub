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
