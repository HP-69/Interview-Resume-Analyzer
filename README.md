# AI Interview Prep

A full-stack web app that generates a personalised interview preparation report. You upload your resume (PDF or DOCX), describe yourself, or both, and paste a job description. The app uses Google Gemini to produce a report tailored to that role.

## Features

- Register, login and logout with JWT cookie authentication
- Upload a resume (PDF or DOCX, up to 5 MB), write a self-description, or both
- AI-generated report with:
  - Match score between your profile and the job
  - Technical and behavioral questions, with the interviewer's intention and how to answer
  - Skill gaps with severity levels
  - A day-by-day preparation plan
- View and delete your past reports
- Generate a tailored resume PDF from a report

## Tech Stack

**Frontend:** React 19, Vite, React Router, Axios, SCSS
**Backend:** Node.js, Express 5, MongoDB with Mongoose, Zod, Multer, pdf-parse, Mammoth, Puppeteer
**AI:** Google Gemini (`@google/genai`)

## Project Structure

```
Backend/     Express API (auth, interview reports, AI service)
Frontend/    React app (auth and interview features)
```

## Getting Started

### Prerequisites

- Node.js 22.12 or newer
- A MongoDB database (a free MongoDB Atlas cluster works)
- A Google Gemini API key

### 1. Backend

```bash
cd Backend
npm install
```

This also downloads the Chrome build that Puppeteer uses to create PDFs. If that step was skipped, run `npx puppeteer browsers install`.

Create a `.env` file in `Backend` using `.env.example` as a template:

```
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=any_long_random_string
GOOGLE_GENAI_API_KEY=your_google_gemini_api_key
```

The server won't start without these three. Optional settings:

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3000` | Port the API listens on |
| `CLIENT_URL` | `http://localhost:5173` | Origin of the frontend, for CORS |
| `GEMINI_MODEL` | `gemini-3.8-flash` | Gemini model to use |
| `TRUST_PROXY_HOPS` | unset | Number of reverse proxies in front of the API |
| `NODE_ENV` | unset | Set to `production` over HTTPS to mark the auth cookie as Secure |

Start the server:

```bash
npm run dev
```

The API runs on http://localhost:3000.

### 2. Frontend

```bash
cd Frontend
npm install
npm run dev
```

The app runs on http://localhost:5173. To use an API on another URL, copy `.env.example` to `.env` and change `VITE_API_URL`. The auth cookie is `SameSite=Lax`, so host the frontend and API on the same site, e.g. `app.example.com` and `api.example.com`.

## Tests

```bash
cd Backend && npm test
cd Frontend && npm run lint && npm run build
```

The backend tests use an in-memory MongoDB (downloaded on the first run) and a local stand-in for Gemini, so they need no database or API key.

## API Overview

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Log in |
| POST | `/api/auth/logout` | Log out |
| GET | `/api/auth/get-me` | Get the logged-in user |
| POST | `/api/interview/` | Generate a new interview report |
| GET | `/api/interview/` | Get all of your reports |
| GET | `/api/interview/report/:interviewId` | Get one report |
| DELETE | `/api/interview/report/:interviewId` | Delete a report |
| POST | `/api/interview/resume/pdf/:interviewId` | Generate a resume PDF |

All `/api/interview` routes require you to be logged in. AI requests are limited to 20 per user per hour. Errors are returned as `{ "message": "..." }`.
