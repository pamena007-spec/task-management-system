# Postman Testing Guide

**Base URL (local):** `http://localhost:5000`
For the deployed API, replace it with your Render URL. Tip: create a Postman variable `baseUrl` and use `{{baseUrl}}/api/tasks`.

**Headers**
- POST / PATCH requests: `Content-Type: application/json` (Body -> raw -> JSON)
- GET / DELETE requests: no special headers needed

Replace `<TASK_ID>` below with the `_id` returned when you create a task.

---

## 1. Create task
- **Method:** POST
- **URL:** `http://localhost:5000/api/tasks`
- **Headers:** `Content-Type: application/json`
- **Body:**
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
- **Expected success (201):**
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
- **Expected error (400)** - see test 15.

**Tip:** create 5-6 different tasks (different status, priority, category and due dates, plus one with a past due date like `2025-01-01`) so filters, sorting and overdue tests show useful results.

---

## 2. Get all tasks
- **Method:** GET
- **URL:** `http://localhost:5000/api/tasks`
- **Headers:** none
- **Expected success (200):**
```json
{
  "success": true,
  "message": "Tasks retrieved successfully",
  "count": 1,
  "total": 1,
  "page": 1,
  "limit": 10,
  "totalPages": 1,
  "data": [ { "_id": "6650f1c2a1b2c3d4e5f60718", "title": "Finish backend assignment", "...": "..." } ]
}
```
- **Expected error:** `500` only if the server/database fails: `{ "success": false, "message": "Internal server error" }`

---

## 3. Get single task
- **Method:** GET
- **URL:** `http://localhost:5000/api/tasks/<TASK_ID>`
- **Headers:** none
- **Expected success (200):**
```json
{
  "success": true,
  "message": "Task retrieved successfully",
  "data": { "_id": "<TASK_ID>", "title": "Finish backend assignment", "...": "..." }
}
```
- **Expected error:** see tests 13 (invalid ID) and 14 (missing task).

---

## 4. Update task
- **Method:** PATCH
- **URL:** `http://localhost:5000/api/tasks/<TASK_ID>`
- **Headers:** `Content-Type: application/json`
- **Body:**
```json
{
  "status": "In Progress",
  "priority": "Medium"
}
```
- **Expected success (200):**
```json
{
  "success": true,
  "message": "Task updated successfully",
  "data": { "_id": "<TASK_ID>", "status": "In Progress", "priority": "Medium", "...": "..." }
}
```
- **Expected errors (400):**
  - Body `{ "status": "Done" }` ->
```json
{ "success": false, "message": "Status must be Pending, In Progress or Completed" }
```
  - Body `{}` -> `{ "success": false, "message": "Please provide at least one valid field to update" }`

---

## 5. Delete task
- **Method:** DELETE
- **URL:** `http://localhost:5000/api/tasks/<TASK_ID>`
- **Headers:** none
- **Expected success (200):**
```json
{
  "success": true,
  "message": "Task deleted successfully",
  "data": { "_id": "<TASK_ID>", "title": "Finish backend assignment", "...": "..." }
}
```
- **Expected error (404)** when the task was already deleted:
```json
{ "success": false, "message": "Task not found" }
```

---

## 6. Filter by status
- **Method:** GET
- **URL:** `http://localhost:5000/api/tasks?status=Pending`
- **Headers:** none
- **Expected success (200):** same format as test 2, but every task in `data` has `"status": "Pending"`.
- **Expected error (400)** for `?status=Done`:
```json
{ "success": false, "message": "Invalid status. Use Pending, In Progress or Completed" }
```
- Combined filter example: `http://localhost:5000/api/tasks?status=Pending&priority=High&category=Study`

---

## 7. Filter by priority
- **Method:** GET
- **URL:** `http://localhost:5000/api/tasks?priority=High`
- **Headers:** none
- **Expected success (200):** every task in `data` has `"priority": "High"`.
- **Expected error (400)** for `?priority=Urgent`:
```json
{ "success": false, "message": "Invalid priority. Use Low, Medium or High" }
```
- Category filter: `http://localhost:5000/api/tasks?category=Study` (invalid category -> 400 `"Invalid category. Use Personal, Work or Study"`).

---

## 8. Search by title
- **Method:** GET
- **URL:** `http://localhost:5000/api/tasks?search=assignment`
- **Headers:** none
- **Expected success (200):** only tasks whose title contains "assignment" (case-insensitive). If nothing matches, `count` is `0` and `data` is `[]`.
- **Expected error:** none for normal text (an empty search is ignored).

---

## 9. Sort tasks
- **Method:** GET
- **URLs:**
  - `http://localhost:5000/api/tasks?sort=latest` (newest first, default)
  - `http://localhost:5000/api/tasks?sort=oldest`
  - `http://localhost:5000/api/tasks?sort=dueDateAsc`
  - `http://localhost:5000/api/tasks?sort=dueDateDesc`
- **Headers:** none
- **Expected success (200):** tasks in `data` appear in the requested order.
- **Expected error (400)** for `?sort=name`:
```json
{ "success": false, "message": "Invalid sort. Use latest, oldest, dueDateAsc or dueDateDesc" }
```

---

## 10. Task statistics
- **Method:** GET
- **URL:** `http://localhost:5000/api/tasks/stats`
- **Headers:** none
- **Expected success (200):**
```json
{
  "success": true,
  "message": "Task statistics retrieved successfully",
  "data": { "total": 6, "pending": 3, "inProgress": 2, "completed": 1 }
}
```
- **Expected error:** `500` only on a server/database failure.

---

## 11. Pagination
- **Method:** GET
- **URL:** `http://localhost:5000/api/tasks?page=1&limit=2`
- **Headers:** none
- **Expected success (200):**
```json
{
  "success": true,
  "message": "Tasks retrieved successfully",
  "count": 2,
  "total": 6,
  "page": 1,
  "limit": 2,
  "totalPages": 3,
  "data": [ { "...": "..." }, { "...": "..." } ]
}
```
- **Expected error (400)** for `?page=0` or `?limit=abc`:
```json
{ "success": false, "message": "Page must be a positive whole number" }
```
(`limit` outside 1-100 gives `"Limit must be a whole number between 1 and 100"`.)

---

## 12. Overdue tasks
- **Method:** GET
- **URL:** `http://localhost:5000/api/tasks/overdue`
- **Headers:** none
- **Expected success (200):** tasks whose `dueDate` is in the past and whose status is not `Completed`:
```json
{
  "success": true,
  "message": "Overdue tasks retrieved successfully",
  "count": 1,
  "data": [ { "title": "Old task", "dueDate": "2025-01-01T00:00:00.000Z", "status": "Pending", "...": "..." } ]
}
```
- **Expected error:** `500` only on a server/database failure.

---

## 13. Invalid ID error
- **Method:** GET (also works for PATCH and DELETE)
- **URL:** `http://localhost:5000/api/tasks/123abc`
- **Headers:** none
- **Expected error (400):**
```json
{ "success": false, "message": "Invalid task ID" }
```

---

## 14. Missing task error
- **Method:** GET (also works for PATCH and DELETE)
- **URL:** `http://localhost:5000/api/tasks/64b7f0c2a1b2c3d4e5f60718` (a valid-format ID that does not exist)
- **Headers:** none
- **Expected error (404):**
```json
{ "success": false, "message": "Task not found" }
```

---

## 15. Invalid input error
- **Method:** POST
- **URL:** `http://localhost:5000/api/tasks`
- **Headers:** `Content-Type: application/json`
- **Body (empty title and wrong status/priority):**
```json
{
  "title": "   ",
  "status": "Done",
  "priority": "Urgent",
  "category": "Sports"
}
```
- **Expected error (400):**
```json
{
  "success": false,
  "message": "Title cannot be empty, Status must be Pending, In Progress or Completed, Priority must be Low, Medium or High, Category must be Personal, Work or Study"
}
```
- Other invalid inputs to try: broken JSON body -> `400 "Invalid JSON in request body"`; `"dueDate": "not-a-date"` -> `400 "Invalid value for field 'dueDate'"`; unknown URL like `/api/unknown` -> `404 "Route not found: GET /api/unknown"`.
