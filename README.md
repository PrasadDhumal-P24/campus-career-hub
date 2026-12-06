# Campus Career Hub

A full-stack web application for managing job and internship opportunities for college students.

## Overview

Campus Career Hub helps students explore and manage opportunities through a simple, responsive interface. Users can view available opportunities, filter them by type, and manage opportunity records.

## Current MVP Features

- Create, view, update and delete opportunities
- Filter by Internship, Full-time and Part-time
- Form validation and error handling
- Responsive user interface
- MongoDB database integration

## Tech Stack

- **Frontend:** React, CSS, Fetch API, Vite
- **Backend:** Node.js, Express.js, Mongoose
- **Database:** MongoDB

## Project Structure

```text
campus-career-hub/
├── Client/
│   ├── public/
│   ├── src/
│   │   ├── Components/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── Server/
│   ├── Model/
│   │   └── Opportunity.js
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB running locally

### 1. Clone the repository

```bash
git clone https://github.com/PrasadDhumal-P24/campus-career-hub.git
cd campus-career-hub
```

### 2. Configure and start the backend

```bash
cd Server
npm install
```

Create a `.env` file inside the `Server` directory using `.env.example` as a reference. Add your own MongoDB connection string.

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/campusCareerHub
```

Start the backend:

```bash
node server.js
```

### 3. Start the frontend

Open a second terminal from the repository root:

```bash
cd Client
npm install
npm run dev
```

Open the local URL shown by Vite.

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/opportunities` | Fetch all opportunities |
| POST | `/api/opportunities` | Create an opportunity |
| PATCH | `/api/opportunities/:id` | Update an opportunity |
| DELETE | `/api/opportunities/:id` | Delete an opportunity |

## Project Status

**Portfolio MVP in development.** The current version demonstrates opportunity CRUD, filtering and React–Express–MongoDB integration. Authentication, recruiter features, live job feeds and deployment are planned future work.

## Future Improvements

- Student and recruiter authentication
- Student profiles and recruiter dashboard
- Verified opportunity listings
- Resume analysis and AI-based job recommendations
- Application tracking
