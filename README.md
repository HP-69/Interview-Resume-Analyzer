# AI Interview Prep

A full-stack web app that generates a personalised interview preparation report. You upload your resume (PDF), describe yourself, and paste a job description. The app uses Google Gemini to produce a report tailored to that role.

## Features

- Register, login and logout with JWT cookie authentication
- Upload a resume PDF (up to 3 MB) along with a self-description and job description
- AI-generated report with:
  - Match score between your profile and the job
  - Technical and behavioral questions, with the interviewer's intention and how to answer
  - Skill gaps with severity levels
  - A day-by-day preparation plan
- View all your past reports
- Generate a tailored resume PDF from a report

## Tech Stack

**Frontend:** React 19, Vite, React Router, Axios, SCSS
**Backend:** Node.js, Express 5, MongoDB with Mongoose, Multer, pdf-parse, Puppeteer
**AI:** Google Gemini (`@google/genai`)

## Project Structure

```
Backend/     Express API (auth, interview reports, AI service)
Frontend/    React app (auth and interview features)
```

## Getting Started

### Prerequisites

- Node.js
- A MongoDB database (a free MongoDB Atlas cluster works)
- A Google Gemini API key

### 1. Backend

```bash
cd Backend
npm install
```

Create a `.env` file in `Backend` using `.env.example` as a template:

```
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=any_long_random_string
GOOGLE_GENAI_API_KEY=your_google_gemini_api_key
```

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

The app runs on http://localhost:5173.

## API Overview

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Log in |
| GET | `/api/auth/logout` | Log out |
| GET | `/api/auth/get-me` | Get the logged-in user |
| POST | `/api/interview/` | Generate a new interview report |
| GET | `/api/interview/` | Get all of your reports |
| GET | `/api/interview/report/:interviewId` | Get one report |
| POST | `/api/interview/resume/pdf/:interviewReportId` | Generate a resume PDF |

All `/api/interview` routes require you to be logged in.