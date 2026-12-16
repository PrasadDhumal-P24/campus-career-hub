# Campus Career Hub

A full-stack job and internship platform for students and fresh graduates in India, covering many fields rather than only IT.

## Features

- Browse, search and filter opportunities by type, field, city and work mode (filters are kept in the URL)
- Opportunity details with a link to the employer's own application page
- Student pages: sign up and login, profile, saved opportunities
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

Create `Server/.env` from `Server/.env.example`, then:

```bash
npm run dev
# optional demo listings (clearly marked as demo)
npm run seed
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

## API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/opportunities` | List opportunities. Optional filters: `type`, `domain`, `mode`, `location`, `q`, `limit` |
| GET | `/api/opportunities/:id` | Get one opportunity |
| POST | `/api/opportunities` | Create an opportunity |
| PATCH | `/api/opportunities/:id` | Update an opportunity |
| DELETE | `/api/opportunities/:id` | Delete an opportunity |
| POST | `/api/contact` | Store a contact message |

## Status

Portfolio project in development.

- Working: opportunity CRUD with validation, search and filters, contact form, security headers, rate limiting, restricted CORS
- In demo mode: student and recruiter sign-in and saved opportunities run in the browser until backend authentication is added
- Planned: JWT authentication, role-based access for writes, listing ownership, saved opportunities in the database, deployment
