# Campus Career Hub

Campus Career Hub is a full-stack job and internship discovery platform for students and fresh graduates in India. It supports opportunities across multiple career domains, not only IT.

## Live deployments

- **Frontend:** https://campus-career-hub-one.vercel.app
- **Backend health:** https://campus-career-hub-api.vercel.app/api/health
- **Public opportunities API:** https://campus-career-hub-api.vercel.app/api/opportunities

The project is deployed as two Vercel projects from this monorepo: a Vite frontend rooted at `Client` and an Express serverless API rooted at `Server`. MongoDB Atlas stores application data.

## Features

- Browse, search and filter opportunities by type, domain, city and work mode; filters are reflected in the URL.
- Open opportunity details and continue to the employer's original application page.
- Student registration/login, profile management and saved opportunities.
- Recruiter registration/login, dashboard, and create/read/update/delete operations for owned listings.
- Contact form with server-side validation and MongoDB persistence.
- Responsive navigation, keyboard-friendly controls, loading/error/empty states and reduced-motion support.
- Clearly labelled sample opportunities for demonstration; these are not verified live vacancies.

## Technology stack

- **Frontend:** React, React Router, Vite and custom CSS.
- **Backend:** Node.js, Express 5 and Mongoose.
- **Database:** MongoDB Atlas.
- **Hosting:** Vercel (frontend and serverless API).

## Repository structure

```text
campus-career-hub/
├── Client/
│   ├── public/images/       Static image assets
│   ├── src/components/      Navbar, footer, cards and shared UI
│   ├── src/context/         Authentication and app state
│   ├── src/data/            Opportunity filters and image sources
│   ├── src/hooks/           Async data and debounce hooks
│   ├── src/pages/           Home, jobs, auth, student, recruiter and info pages
│   ├── src/services/        API client and feature services
│   ├── src/utils/           Formatting and validation helpers
│   └── vercel.json          SPA route rewrites and asset caching
├── Server/
│   ├── api/                 Vercel serverless entry point
│   ├── config/              MongoDB connection
│   ├── controllers/         API request handlers
│   ├── middleware/          Auth, validation, rate limits and errors
│   ├── Model/               Mongoose models
│   ├── routes/              REST API routes
│   ├── seed/                Optional demo-data scripts
│   ├── tests/               Automated API tests
│   └── server.js            Express application
└── README.md
```

## Run locally

Use a current Node.js LTS release.

### 1. Backend

```bash
cd Server
npm install
```

Create `Server/.env` from `Server/.env.example` and set:

- `MONGO_URI`: local MongoDB or Atlas connection string.
- `JWT_SECRET`: a long random signing secret (at least 16 characters; use a stronger random value for real deployments).
- `JWT_EXPIRES_IN`: optional token lifetime (defaults to `7d`).
- `CLIENT_URL`: comma-separated allowed frontend origins.

Generate a random JWT secret locally:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Start the API:

```bash
npm run dev
```

Optional demo data (only outside production):

```bash
npm run seed
```

The seed script is idempotent and marks all sample records as demo listings. To assign ownerless demo listings to a recruiter account, register that recruiter first, then run:

```bash
npm run claim -- recruiter@example.com
```

### 2. Frontend

```bash
cd Client
npm install
```

Create `Client/.env` from `Client/.env.example`. For local development, set `VITE_API_BASE_URL=http://localhost:5000`, then run:

```bash
npm run dev
```

### 3. Tests and build

Backend API tests use an in-memory MongoDB and do not modify the Atlas database:

```bash
cd Server
npm test
```

Build the frontend:

```bash
cd Client
npm run build
```

## API overview

Authentication uses a JWT sent as `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | Health check |
| POST | `/api/auth/register` | Public | Create a student or recruiter account |
| POST | `/api/auth/login` | Public | Log in |
| GET, PATCH | `/api/auth/me` | Signed in | Read or update own profile |
| GET | `/api/opportunities` | Public | List/filter opportunities using `type`, `domain`, `mode`, `location`, `q`, `page` and `limit` |
| GET | `/api/opportunities/filters` | Public | Filter dropdown values |
| GET | `/api/opportunities/:id` | Public | Opportunity details |
| GET | `/api/opportunities/mine` | Recruiter | Own listings |
| POST | `/api/opportunities` | Recruiter | Create a listing |
| PATCH, DELETE | `/api/opportunities/:id` | Listing owner | Update or delete a listing |
| GET | `/api/saved`, `/api/saved/ids` | Student | List saved opportunities |
| POST, DELETE | `/api/saved/:opportunityId` | Student | Save or unsave an opportunity |
| POST | `/api/contact` | Public | Store a contact message |

## Security notes

- Passwords are hashed with bcrypt; JWT signing secrets remain in server-side environment variables.
- Role checks protect write endpoints; recruiters can only edit/delete their own listings.
- Request bodies are limited and fields are whitelisted/validated.
- Helmet security headers, restricted CORS and rate limits are enabled.
- Never commit `.env` files or expose database/JWT secrets in source code, screenshots or support requests.

## Current scope and limitations

- The ten current sample opportunities are fictional demonstration records, clearly labelled as such.
- Company/recruiter identity verification, live third-party job feeds, in-platform applications, applicant tracking and AI matching are not implemented.
- Public recruiter registration is available; company verification is not currently part of the MVP.
- Contact messages are stored in the database; no email delivery workflow is configured.

## Deployment configuration

### Frontend Vercel project

- Project: `campus-career-hub`
- Root directory: `Client`
- Framework: Vite
- Environment variable: `VITE_API_BASE_URL=https://campus-career-hub-api.vercel.app`
- `Client/vercel.json` rewrites client-side routes to `index.html` and gives static images long-lived caching headers.

### Backend Vercel project

- Project: `campus-career-hub-api`
- Root directory: `Server`
- Serverless entry point: `Server/api/index.js`
- Environment variables: `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `NODE_ENV=production` and `CLIENT_URL`.
- `CLIENT_URL` must contain the exact deployed frontend origins, comma-separated and without trailing slashes.

### MongoDB Atlas

- Atlas database: `campusCareerHub`
- The application database user is scoped to read/write access on this database.
- The Atlas Network Access list currently allows `0.0.0.0/0` because Vercel serverless egress IPs are dynamic. Keep the database user's permissions least-privileged and never expose its credentials to the frontend.

