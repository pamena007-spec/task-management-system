# Viva Preparation - 25 Questions and Answers

**1. What is Node.js?**
Node.js is a JavaScript runtime built on Chrome's V8 engine that lets us run JavaScript on the server, outside the browser.

**2. What is Express.js?**
Express.js is a lightweight Node.js framework that makes it easy to create servers, routes and middleware for web applications and APIs.

**3. What is MongoDB?**
MongoDB is a NoSQL database that stores data as flexible JSON-like documents (BSON) inside collections instead of tables and rows.

**4. What is MongoDB Atlas?**
Atlas is MongoDB's free/paid cloud service, so we can host our database online instead of installing MongoDB on our computer.

**5. What is Mongoose?**
Mongoose is an ODM library for Node.js that lets us define schemas and models and talk to MongoDB using simple JavaScript methods.

**6. What is a REST API?**
A REST API is a way for applications to communicate over HTTP using URLs and methods like GET, POST, PATCH and DELETE, usually exchanging JSON.

**7. What HTTP methods did you use and why?**
POST to create, GET to read, PATCH to update part of a task, and DELETE to remove a task.

**8. What is the difference between PUT and PATCH?**
PUT replaces the whole resource, while PATCH changes only the fields that are sent. This project uses PATCH.

**9. What is CRUD?**
CRUD means Create, Read, Update, Delete - the four basic database operations. In this project they map to POST, GET, PATCH and DELETE.

**10. What is middleware in Express?**
Middleware is a function that runs between the request and the response. It can read or change the request, end the response, or call `next()`. Examples here: `express.json()` and the error handler.

**11. What is routing?**
Routing decides which code runs for a given URL and HTTP method, for example `GET /api/tasks/:id` runs `getTaskById`.

**12. Why must `/stats` and `/overdue` come before `/:id`?**
Express checks routes from top to bottom. If `/:id` came first, "stats" would be treated as an ID and the stats route would never run.

**13. What is a controller?**
A controller is a file with the functions that contain the logic of each endpoint, such as creating or deleting a task. It keeps routes clean.

**14. What is a model?**
A model represents a collection in MongoDB. It uses a schema and gives us methods like `find`, `create` and `findByIdAndDelete`.

**15. What is a schema and how did you validate data?**
A schema defines the structure and rules of a document. I used `required` for the title, `enum` for status, priority and category, `default` values, and `trim`.

**16. What does `timestamps: true` do?**
It automatically adds and updates the `createdAt` and `updatedAt` fields.

**17. What are environment variables and why use dotenv?**
They store settings and secrets (like `MONGO_URI` and `PORT`) outside the code. The `dotenv` package loads them from the `.env` file into `process.env`.

**18. Why is `.env` in `.gitignore`?**
To stop passwords and database credentials from being uploaded to GitHub, where others could see them.

**19. What is Postman used for?**
Postman is a tool to send requests to an API and check the responses without building a frontend.

**20. Which HTTP status codes did you use?**
200 for success, 201 for created, 400 for invalid input, 404 for not found and 500 for server errors.

**21. What is async/await?**
It is a clean way to write asynchronous code. `await` pauses the function until a promise (like a database query) finishes, and the function must be marked `async`.

**22. How do you handle errors in your project?**
Controllers use try/catch and pass errors to `next(error)`. A central error middleware turns them into JSON with the right status code. I also validate ObjectIds before querying.

**23. How do filtering, search and pagination work?**
I build a filter object from query parameters (status, priority, category, a case-insensitive regex for title search), then use `sort`, `skip` and `limit`. Skip is `(page - 1) * limit`.

**24. What is Git and GitHub?**
Git is a version control tool that tracks code changes through commits. GitHub is an online platform to store Git repositories and share them.

**25. How did you deploy the API?**
I pushed the code to GitHub, created a Web Service on Render connected to the repo, used `npm install` as the build command and `npm start` as the start command, and added `MONGO_URI` as an environment variable. Atlas network access had to allow Render.
