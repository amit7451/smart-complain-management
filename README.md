# Smart Complaint Management System

An AI-powered smart complaint management system built with the MERN stack (MongoDB, Express, React, Node.js) and Tailwind CSS. The system allows citizens to register complaints, which are then analyzed by AI to determine priority, responsible department, and generate a suggested response.

## Features

- **User Authentication**: Secure signup and login functionality.
- **Complaint Management**: Register, view, update status, and delete complaints.
- **AI Analysis**: Automatically analyze complaints using AI (via OpenRouter) to determine priority (Low, Medium, High, Critical), assign a department, summarize the issue, and draft a response.
- **Dashboard**: Overview of complaints, recent activities, and statistics.
- **Analytics**: Visualizations for complaint trends, statuses, categories, and resolution rates.
- **Responsive Design**: Modern, glassmorphic UI built with Tailwind CSS, supporting dark mode.

## Project Structure

This is a monorepo containing both the frontend and backend.

- `backend/`: Node.js, Express, MongoDB API server.
- `frontend/`: React, Vite, Tailwind CSS client application.

## Prerequisites

- Node.js (v18 or higher recommended)
- MongoDB instance (local or Atlas)
- OpenRouter API Key (for AI analysis)

## Setup and Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd smart-complain-management
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Configure the environment variables:
Create a `.env` file in the `backend` directory (copy from `.env.example`) and fill in your details:
```
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
MONGO_URI=mongodb://127.0.0.1:27017/smart-complaint
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
AI_MODEL=openai/gpt-3.5-turbo
OPENROUTER_API_KEY=your_openrouter_api_key_here
```

Start the backend server:
```bash
npm run dev
```

### 3. Frontend Setup

```bash
cd frontend
npm install
```

Configure the environment variables:
Create a `.env` file in the `frontend` directory (copy from `.env.example`):
```
VITE_API_URL=http://localhost:5000/api
```

Start the frontend development server:
```bash
npm run dev
```

## Building for Production

### Frontend
To build the frontend for production:
```bash
cd frontend
npm run build
```
This will create a `dist` directory with the static assets.

### Backend
To run the backend in production mode:
```bash
cd backend
NODE_ENV=production node server.js
```

## Technologies Used

- **Frontend**: React, Vite, React Router, Tailwind CSS, Framer Motion, Recharts, Lucide React, Axios.
- **Backend**: Node.js, Express, MongoDB, Mongoose, JSON Web Tokens (JWT), Express Validator, Axios.
- **AI**: OpenRouter API.
