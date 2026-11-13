# Campus Career Hub

A full-stack web application for managing job and internship opportunities for college students.

## Overview

Campus Career Hub helps students explore and manage opportunities through a simple, responsive interface. Users can view available opportunities, filter them by type, and manage opportunity records.

## Features

- Create new job and internship opportunities
- View all available opportunities
- Edit existing opportunity details
- Delete opportunities
- Filter by Internship, Full-time, and Part-time
- Form validation and error handling
- Responsive user interface
- MongoDB database integration

## Tech Stack

**Frontend**
- React.js
- CSS
- Fetch API

**Backend**
- Node.js
- Express.js
- Mongoose

**Database**
- MongoDB

## Project Structure

```text
Campus Career Hub/
├── client/
│   └── src/
├── server/
│   ├── models/
│   │   └── Opportunity.js
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js
└── README.md
```

## Getting Started

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd "Campus Career Hub"
```

### 2. Setup the backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` folder:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/campusCareerHub
```

Start the backend:

```bash
node server.js
```

### 3. Setup the frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/opportunities` | Fetch all opportunities |
| POST | `/api/opportunities` | Create an opportunity |
| PATCH | `/api/opportunities/:id` | Update an opportunity |
| DELETE | `/api/opportunities/:id` | Delete an opportunity |

## Future Improvements

- User authentication and profiles
- Recruiter dashboard
- Verified job listings
- Resume analysis and AI-based job recommendations
- Application tracking

## Project Status

Portfolio MVP — core opportunity management and full-stack integration completed. Deployment and future enhancements are planned.

## Author

Developed as a full-stack portfolio project.