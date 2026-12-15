# Task Management System (REST API)

A backend REST API for managing tasks, built with **Node.js, Express.js and MongoDB (Mongoose)**.
This is my individual backend project for **Milestone Project 3**.

## Project Overview
The API lets a user create, view, update, delete, search, filter and sort tasks. All data is stored permanently in a MongoDB Atlas database. This is a backend-only project (no frontend) and it is tested using Postman.

## Problem Statement
People often lose track of their work because tasks are scattered across notes and messages. This project provides a simple, organized backend service where tasks can be stored with a status, priority, due date and category, and then quickly found again using filters, search and sorting.

## Features
**Core**
- Create, read (all / single), update and delete tasks
- Input validation and centralized error handling
- JSON responses with proper HTTP status codes

**Additional**
- Filter by status (Pending, In Progress, Completed), priority (Low, Medium, High) and category (Personal, Work, Study)
- Search tasks by title
- Sort by latest, oldest, due date ascending / descending
- Task statistics (total, pending, in progress, completed)
- Multiple filters can be combined in one request

**Bonus**
- Pagination using `page` and `limit`
- Overdue tasks endpoint
- Task categories

## Technologies Used
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- dotenv
- Nodemon (development)
- Postman (API testing)

## Folder Structure
```
task-management-system/
├── config/
│   └── db.js                  # MongoDB connection
├── controllers/
│   └── taskController.js      # Logic for each endpoint
├── middleware/
│   └── errorMiddleware.js     # 404 + centralized error handler
├── models/
│   └── taskModel.js           # Mongoose Task schema
├── routes/
│   └── taskRoutes.js          # Express Router
├── docs/
│   ├── POSTMAN_TESTING.md     # Detailed Postman test cases
│   ├── SETUP_GUIDE.md         # Setup, Git commits, Render deployment
│   └── VIVA_QUESTIONS.md      # 25 viva questions and answers
├── .env                       # Local secrets (not uploaded to GitHub)
├── .env.example               # Template for environment variables
├── .gitignore
├── package.json
├── server.js                  # App entry point
└── README.md
```

## Installation Instructions
1. Install **Node.js (LTS)** from https://nodejs.org and **Git** from https://git-scm.com.
2. Open the project folder in VS Code.
3. Open the terminal in VS Code (`Ctrl + ~`) and run:
```powershell
npm install
```

## How to Run the Project in VS Code
```powershell
# Development mode (auto restarts when you save a file)
npm run dev

# Normal mode
npm start
```
When it works you will see:
```
MongoDB connected: <your-cluster-host>
Server running on port 5000
```
Open http://localhost:5000 in the browser. You should see `{"success":true,"message":"Task Management API is running"}`.

## MongoDB Atlas Configuration
1. Create a free account at https://www.mongodb.com/cloud/atlas.
2. Create a free **M0** cluster.
3. **Database Access** -> Add New Database User -> choose a username and password (save them).
4. **Network Access** -> Add IP Address. For local testing add your current IP. For Render deployment you can use `0.0.0.0/0` (see `docs/SETUP_GUIDE.md` for the security notes).
5. **Database** -> Connect -> Drivers -> copy the connection string.
6. Replace `<password>` with your password and add the database name `task_management` before the `?`.

## Environment Variable Setup
The `.env` file contains:
```
PORT=5000
MONGO_URI=your_mongodb_connection_string
```
Replace `your_mongodb_connection_string` with your Atlas connection string, for example:
```
MONGO_URI=mongodb+srv://myUser:myPassword@cluster0.abcde.mongodb.net/task_management?retryWrites=true&w=majority
```
`.env.example` shows the same format with placeholders. `.env` is listed in `.gitignore`, so your credentials are never uploaded to GitHub. If your password has special characters (like `@` or `#`), URL-encode them or choose a simple password.

## API Endpoint Documentation
Base URL (local): `http://localhost:5000`

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/tasks` | Create task |
| GET | `/api/tasks` | Get all tasks (filters, search, sort, pagination) |
| GET | `/api/tasks/:id` | Get task by ID |
| PATCH | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |
| GET | `/api/tasks/stats` | Get task statistics |
| GET | `/api/tasks/overdue` | Get overdue tasks |

### Task fields
| Field | Type | Rules |
|-------|------|-------|
| title | String | Required, cannot be empty |
| description | String | Optional |
| status | String | `Pending` (default), `In Progress`, `Completed` |
| priority | String | `Low`, `Medium` (default), `High` |
| dueDate | Date | Optional (example: `2026-12-31`) |
| category | String | Optional: `Personal`, `Work`, `Study` |
| createdAt / updatedAt | Date | Added automatically |

### Query parameters for `GET /api/tasks`
| Parameter | Example | Meaning |
|-----------|---------|---------|
| status | `?status=Pending` | Filter by status |
| priority | `?priority=High` | Filter by priority |
| category | `?category=Study` | Filter by category |
| search | `?search=assignment` | Search in title (case-insensitive) |
| sort | `?sort=latest` | `latest` (default), `oldest`, `dueDateAsc`, `dueDateDesc` |
| page, limit | `?page=1&limit=5` | Pagination (default page 1, limit 10, max 100) |

Filters can be combined: `/api/tasks?status=Pending&priority=High&category=Study&sort=dueDateAsc&page=1&limit=5`

Note: with `dueDateAsc`, tasks that have no due date appear first (MongoDB treats a missing value as the smallest).

### Create a task - `POST /api/tasks`
Request body:
```json
{
  "title": "Finish backend assignment",
  "description": "Complete Milestone Project 3",
  "status": "Pending",
  "priority": "High",
  "dueDate": "2026-12-31",
  "category": "Study"
}
```
Response `201`:
```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "_id": "6650f1c2a1b2c3d4e5f60718",
    "title": "Finish backend assignment",
    "description": "Complete Milestone Project 3",
    "status": "Pending",
    "priority": "High",
    "dueDate": "2026-12-31T00:00:00.000Z",
    "category": "Study",
    "createdAt": "2026-12-14T10:00:00.000Z",
    "updatedAt": "2026-12-14T10:00:00.000Z",
    "__v": 0
  }
}
```

### Update a task - `PATCH /api/tasks/:id`
Send only the fields you want to change. Send `null` or `""` for `description`, `dueDate` or `category` to remove them.
```json
{ "status": "Completed" }
```

### Statistics - `GET /api/tasks/stats`
```json
{
  "success": true,
  "message": "Task statistics retrieved successfully",
  "data": { "total": 10, "pending": 4, "inProgress": 3, "completed": 3 }
}
```

### Error responses
```json
{ "success": false, "message": "Task not found" }
```
| Code | Meaning |
|------|---------|
| 200 | Successful request |
| 201 | Task created successfully |
| 400 | Invalid input or request (bad ID, bad status, empty title, bad JSON...) |
| 404 | Task or route not found |
| 500 | Internal server error |

## Postman Testing Instructions
Quick start:
1. Start the server with `npm run dev`.
2. In Postman create a collection called **Task Management API**.
3. For POST and PATCH requests set the header `Content-Type: application/json` and choose **Body -> raw -> JSON**.
4. Test every endpoint from the table above.

The full list of **15 test cases**, each with method, URL, headers, sample body, expected success response and expected error response, is in [`docs/POSTMAN_TESTING.md`](docs/POSTMAN_TESTING.md).

## GitHub Upload Instructions
```powershell
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/<your-username>/task-management-system.git
git push -u origin main
```
Create the empty **public** repository on github.com first (do not add a README there). Before pushing, run `git status` and confirm `.env` is **not** listed. The suggested 12 step-by-step commits are in [`docs/SETUP_GUIDE.md`](docs/SETUP_GUIDE.md).

## Deployment Instructions (Render)
1. Push the project to GitHub.
2. On https://render.com create an account and click **New -> Web Service**.
3. Connect your GitHub repository.
4. Set **Build Command** to `npm install` and **Start Command** to `npm start`.
5. Under **Environment Variables** add `MONGO_URI` with your Atlas connection string (Render sets `PORT` itself).
6. Click **Create Web Service** and wait for the deploy to finish.
7. Test the live URL with Postman.

Full step-by-step details are in [`docs/SETUP_GUIDE.md`](docs/SETUP_GUIDE.md).

## Live API URL
```
https://<your-service-name>.onrender.com
```
*(Placeholder - replace with the real URL shown at the top of your Render service page after deployment.)*

## Screenshots
Add your screenshots here after testing (save them in a `screenshots/` folder):

- MongoDB Atlas collection with tasks
- Postman: Create task (201)
- Postman: Get all tasks
- Postman: Filter / search / sort
- Postman: Statistics and overdue tasks
- Postman: Error responses (400 / 404)
- Render deployment success

## AI Usage Declaration
AI tools were used for coding assistance, debugging and documentation while building this project. I reviewed, tested and understood the code and can explain how every part works.
#   t a s k - m a n a g e m e n t - s y s t e m  
 