# Beginner-Friendly Setup Guide (Windows PowerShell)

## 1. Open the project in VS Code
1. Unzip `task-management-system.zip` (right-click -> Extract All).
2. Open VS Code -> **File -> Open Folder** -> select the `task-management-system` folder.
3. Open the terminal: **Terminal -> New Terminal** (make sure it is PowerShell and the path ends with `task-management-system`).
4. Check that Node.js and Git are installed:
```powershell
node -v
npm -v
git --version
```
If any command fails, install Node.js (LTS) from https://nodejs.org and Git from https://git-scm.com, then restart VS Code.

## 2. Install Node.js dependencies
```powershell
npm install
```
This creates the `node_modules` folder.

If PowerShell shows "running scripts is disabled", run this once and try again:
```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

## 3. Configure MongoDB Atlas
1. Go to https://www.mongodb.com/cloud/atlas and sign up (free).
2. Create a project and click **Build a Database** -> choose the free **M0** plan -> choose a provider and the region nearest to you -> **Create**.
3. **Database Access** (left menu) -> **Add New Database User**:
   - Authentication: Password
   - Enter a username and a simple password (letters and numbers are safest). Save them.
   - Role: *Read and write to any database* -> **Add User**.
4. **Network Access** (left menu) -> **Add IP Address**:
   - For local testing choose **Add Current IP Address** (more secure).
   - If your IP changes or for Render deployment, you may use `0.0.0.0/0` (allow from anywhere). This is acceptable for a student project **only** because the database is still protected by your username and password. Use a strong password and never share it.
5. **Database** -> **Connect** -> **Drivers** -> copy the connection string. It looks like:
```
mongodb+srv://<username>:<password>@cluster0.abcde.mongodb.net/?retryWrites=true&w=majority
```
6. Replace `<username>` and `<password>` with your user's details, and add the database name `task_management` right before the `?`:
```
mongodb+srv://myUser:myPassword@cluster0.abcde.mongodb.net/task_management?retryWrites=true&w=majority
```
The `task_management` database and `tasks` collection are created automatically when you save the first task.

## 4. Create / edit the .env file
The ZIP already contains a `.env` file. Open it in VS Code and replace the placeholder:
```
PORT=5000
MONGO_URI=mongodb+srv://myUser:myPassword@cluster0.abcde.mongodb.net/task_management?retryWrites=true&w=majority
```
If the file is missing, create it from the example:
```powershell
Copy-Item .env.example .env
```
Never share `.env` and never upload it to GitHub (it is already listed in `.gitignore`).

## 5. Start the server
```powershell
npm run dev
```
Expected output:
```
MongoDB connected: cluster0-shard-00-00.abcde.mongodb.net
Server running on port 5000
```
Use `npm start` for normal mode. Stop the server with `Ctrl + C`.

Common problems:
- `MongoDB connection failed: bad auth` -> wrong username or password in `MONGO_URI`.
- `MongoDB connection failed: ... ECONNREFUSED / timed out` -> your IP is not allowed in Atlas **Network Access**.
- `EADDRINUSE` -> port 5000 is already used; change `PORT` in `.env` (for example 5001).

## 6. Check the server in the browser
Open http://localhost:5000 - you should see:
```json
{"success":true,"message":"Task Management API is running"}
```
You can also open http://localhost:5000/api/tasks to see the (empty) task list.

## 7. Test all APIs using Postman
1. Install Postman from https://www.postman.com/downloads and open it.
2. Click **New -> HTTP Request** (or create a Collection named "Task Management API").
3. Follow the 15 test cases in `docs/POSTMAN_TESTING.md`. Order that works well: create 5-6 tasks -> get all -> get one -> update -> filters/search/sort -> stats -> pagination -> overdue -> delete -> error tests.
4. For POST/PATCH choose **Body -> raw -> JSON** and make sure the header `Content-Type: application/json` is set.
5. Take screenshots of the results for your README / submission.

## 8. Upload the project to GitHub
### Create a public repository
1. Sign in at https://github.com.
2. Click **+ -> New repository**.
3. Repository name: `task-management-system`. Choose **Public**.
4. Do **not** tick "Add a README", ".gitignore" or "license" (the project already has them). Click **Create repository**.

### Configure Git (first time only)
```powershell
git config --global user.name "Your Name"
git config --global user.email "your-email@example.com"
```

### Initialise and make 12 meaningful commits
Run these in the VS Code terminal, in order, from the project folder:
```powershell
git init
git branch -M main

# 1
git add .gitignore .env.example
git commit -m "Initial project setup with .gitignore and .env.example"

# 2
git add package.json package-lock.json
git commit -m "Install dependencies: express, mongoose, dotenv, nodemon"

# 3
git add server.js
git commit -m "Configure Express server with JSON parsing and health route"

# 4
git add config/db.js
git commit -m "Connect to MongoDB Atlas using Mongoose"

# 5
git add models/taskModel.js
git commit -m "Create Task model with validation and timestamps"

# 6
git add middleware/errorMiddleware.js
git commit -m "Add centralized error handling and 404 middleware"

# 7
git add controllers/taskController.js
git commit -m "Implement task controller: CRUD, filtering, search, sorting, pagination, stats and overdue tasks"

# 8
git add routes/taskRoutes.js
git commit -m "Add task routes with stats and overdue routes before :id route"

# 9
git add docs/POSTMAN_TESTING.md
git commit -m "Add Postman testing guide for all endpoints"

# 10
git add docs/VIVA_QUESTIONS.md
git commit -m "Add viva preparation questions and answers"

# 11
git add docs/SETUP_GUIDE.md
git commit -m "Add setup, GitHub and Render deployment guide"

# 12
git add README.md
git commit -m "Complete README documentation"
```
Note: filtering, search, sorting, pagination, statistics and overdue tasks all live in one controller file, so they are grouped into commit 7. If you want those features as separate commits, make a small real change for each one (for example add a comment or adjust a message) and commit it with a message such as "Add sorting and pagination". Do not make empty or fake commits.

Check that `.env` is not going to be uploaded and that all files are committed:
```powershell
git status
git log --oneline
```
`.env` must **not** appear in `git status`.

### Push to GitHub
```powershell
git remote add origin https://github.com/<your-username>/task-management-system.git
git push -u origin main
```
If asked to log in, sign in through the browser window, or use a Personal Access Token as the password (GitHub -> Settings -> Developer settings -> Personal access tokens). Refresh the repository page to see your files.

## 9. Deploy using Render
1. Go to https://render.com and click **Get Started** -> sign up with your GitHub account (this also links GitHub).
2. Click **New + -> Web Service**.
3. Choose **Build and deploy from a Git repository**, select your `task-management-system` repository (click *Configure account* if it is not listed).
4. Fill in the form:
   - **Name:** `task-management-system` (this becomes part of your URL)
   - **Region:** nearest to you
   - **Branch:** `main`
   - **Runtime / Language:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Free
5. Open **Environment Variables** (Advanced) -> **Add Environment Variable**:
   - Key: `MONGO_URI`  Value: your Atlas connection string
   - You do **not** need to add `PORT`; Render provides it automatically and the app reads `process.env.PORT`.
6. Click **Create Web Service**. Watch the **Logs**; deployment is finished when you see `Server running on port ...` and the status says **Live**.
7. Make sure Atlas **Network Access** allows Render (add `0.0.0.0/0` as explained in step 3 above).
8. **Get your live URL:** it is shown at the top of the service page, in the form `https://<your-service-name>.onrender.com`. Paste it in the "Live API URL" section of `README.md`, commit and push:
```powershell
git add README.md
git commit -m "Add live API URL to README"
git push
```
9. **Test the live API in Postman:** replace `http://localhost:5000` with your Render URL, for example `GET https://<your-service-name>.onrender.com/api/tasks`, and repeat the main tests.

Free Render services go to sleep when unused, so the first request after a break can take about 30-60 seconds.
