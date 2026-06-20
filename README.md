# Taskly - Premium Task Management Portal

Taskly is a modern, responsive, full-stack Task Management Portal built using React.js (Vite + Tailwind CSS), Node.js (Express), and MySQL, adhering strictly to the **MVC (Model-View-Controller) Architecture**. 

It features secure JWT user authentication, task search, status-based filtering, chronological sorting, pagination, real-time statistics, dark/light theme switching, and automated API testing.

---

## Folder Structure

```
project-root/
├── backend/
│   ├── config/
│   │   └── db.js            # MySQL connection pool
│   ├── controllers/
│   │   ├── authController.js # Auth actions (login, register, profile)
│   │   └── taskController.js # Task actions (CRUD, stats)
│   ├── middleware/
│   │   └── authMiddleware.js # JWT verification
│   ├── models/
│   │   ├── userModel.js      # DB queries for users
│   │   └── taskModel.js      # DB queries for tasks
│   ├── routes/
│   │   ├── authRoutes.js     # Auth endpoint mapping
│   │   └── taskRoutes.js     # Task endpoint mapping
│   ├── tests/
│   │   ├── auth.test.js      # Authentication endpoint unit tests
│   │   └── task.test.js      # Tasks endpoint unit tests
│   ├── .env                  # Backend credentials config
│   ├── package.json          # Node dependencies
│   ├── server.js             # Express app entrypoint
│   └── schema.sql            # Database schema script
├── frontend/
│   ├── src/
│   │   ├── components/       # Shared UI (Navbar, Cards, Filters)
│   │   ├── pages/            # Core views (Login, Dashboard, AddTask)
│   │   ├── services/         # Axios API clients
│   │   ├── App.css
│   │   ├── App.jsx           # Client routes
│   │   ├── index.css         # Tailwind style sheets
│   │   └── main.jsx          # Bootstrap mount
│   ├── index.html            # Core document
│   ├── tailwind.config.js    # Styling layout
│   ├── postcss.config.js
│   ├── vite.config.js        # Build configuration
│   └── package.json          # UI dependencies
└── README.md                 # Documentation
```

---

## Features

1. **Dashboard Page**: Renders tasks assigned to the authenticated user inside card layouts with loading states, search matching, and status controls.
2. **Task Creation Form**: Validates inputs client and server-side (Title required, Description ≥ 20 characters).
3. **JWT Authentication**: Secure user registration, password hashing using `bcryptjs`, token generation, and Protected route wrappers.
4. **Interactive Filters**: Refine list items instantly by status (All, Pending, In Progress, Completed).
5. **Real-time Title Search**: Input debouncing to query tasks by title without overloading the database.
6. **Dashboard Statistics**: Dynamic metrics showing counts of total, pending, in-progress, and completed tasks.
7. **Pagination**: Prev/Next navigation with a configurable page size selector.
8. **Sorting**: Arrange tasks chronologically by Newest First or Oldest First.
9. **Dark Mode Toggle**: Persistent selection utilizing `localStorage` and Tailwind's class dark selector.
10. **Backend API Testing**: Full suite of unit and integration tests using Jest and Supertest.

---

## Technologies Used

* **Frontend**: React (Functional Components & Hooks), Axios, Tailwind CSS v3, Lucide React (Icons), React Router v6.
* **Backend**: Node.js, Express.js, JSON Web Tokens (JWT), BcryptJS.
* **Database**: MySQL, `mysql2` (Promise connection pool).
* **Testing**: Jest, Supertest.

---

## Setup & Installation

### Prerequisite
* Make sure you have **Node.js** (v16+) and **MySQL Server** installed and running on your system.

### Database Setup
1. Log into your MySQL CLI or manager:
   ```bash
   mysql -u root -p
   ```
2. Create the database and tables using the provided script `backend/schema.sql`:
   ```sql
   CREATE DATABASE task_portal_db;
   USE task_portal_db;
   
   -- run the SQL script contents inside backend/schema.sql
   ```

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure the `.env` file (adjust credentials if your local database username/password differs):
   ```env
   PORT=5000
   DB_HOST=127.0.0.1
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=task_portal_db
   JWT_SECRET=super_secret_jwt_key_12345_task_manager
   ```
4. Start the server (Development mode):
   ```bash
   npm run dev
   ```
   *The backend server will run on [http://localhost:5000](http://localhost:5000).*

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development build:
   ```bash
   npm run dev
   ```
   *The frontend dashboard will load automatically on [http://localhost:3000](http://localhost:3000).*

---

## API Documentation

### Public Endpoints

#### POST `/api/auth/register`
Creates a user account and returns a signed JWT.
* **Request Body**:
  ```json
  {
    "username": "coder123",
    "email": "coder@example.com",
    "password": "password123"
  }
  ```
* **Response (201 Created)**:
  ```json
  {
    "message": "Registration successful.",
    "token": "eyJhbGciOiJIUzI1NiIsIn...",
    "user": {
      "id": 1,
      "username": "coder123",
      "email": "coder@example.com"
    }
  }
  ```

#### POST `/api/auth/login`
Validates user credentials and signs JWT.
* **Request Body**:
  ```json
  {
    "email": "coder@example.com",
    "password": "password123"
  }
  ```
* **Response (200 OK)**:
  ```json
  {
    "message": "Login successful.",
    "token": "eyJhbGciOiJIUzI1NiIsIn...",
    "user": {
      "id": 1,
      "username": "coder123",
      "email": "coder@example.com"
    }
  }
  ```

---

### Protected Endpoints (Requires `Authorization: Bearer <token>` Header)

#### GET `/api/tasks`
Fetch tasks for the logged-in user with filters, search, and page variables.
* **Query Parameters**:
  * `status`: `All`, `Pending`, `In Progress`, `Completed` (default: `All`)
  * `search`: string to search by title
  * `sortBy`: `newest`, `oldest` (default: `newest`)
  * `page`: integer (default: `1`)
  * `limit`: integer (default: `6`)
* **Response (200 OK)**:
  ```json
  {
    "tasks": [
      {
        "id": 1,
        "user_id": 1,
        "title": "Build Login Page",
        "description": "Create a responsive login page with validations",
        "status": "Pending",
        "created_at": "2026-06-20T14:52:16.000Z"
      }
    ],
    "total": 1,
    "page": 1,
    "limit": 6,
    "totalPages": 1
  }
  ```

#### POST `/api/tasks`
Create a new task.
* **Request Body**:
  ```json
  {
    "title": "Configure Database",
    "description": "Write schema migrations and seed tasks for testing connection.",
    "status": "In Progress"
  }
  ```
* **Response (201 Created)**:
  ```json
  {
    "message": "Task created successfully",
    "task": {
      "id": 2,
      "userId": 1,
      "title": "Configure Database",
      "description": "Write schema migrations and seed tasks for testing connection.",
      "status": "In Progress"
    }
  }
  ```

#### PUT `/api/tasks/:id`
Updates a task's status.
* **Request Body**:
  ```json
  {
    "status": "Completed"
  }
  ```
* **Response (200 OK)**:
  ```json
  {
    "message": "Task status updated successfully",
    "task": {
      "id": 2,
      "user_id": 1,
      "title": "Configure Database",
      "description": "...",
      "status": "Completed"
    }
  }
  ```

#### DELETE `/api/tasks/:id`
Deletes a task.
* **Response (200 OK)**:
  ```json
  {
    "message": "Task deleted successfully"
  }
  ```

#### GET `/api/tasks/stats`
Compiles dashboard count metrics.
* **Response (200 OK)**:
  ```json
  {
    "total": 12,
    "pending": 4,
    "inProgress": 3,
    "completed": 5
  }
  ```

---

## Running Unit Tests
We use Jest and Supertest to verify routes and controller logic without requiring a live database connection (queries are mocked).
1. Go to the backend folder:
   ```bash
   cd backend
   ```
2. Run the test command:
   ```bash
   npm run test
   ```

---

## Assumptions Made

1. **User Ownership**: Tasks belong strictly to the user who created them. Query parameters filters tasks based on the authenticated user's ID payload extracted from the JWT.
2. **Status Values**: The default status transitions are limited to `Pending`, `In Progress`, and `Completed`.
3. **Database Availability**: The application expects standard InnoDB engine capabilities and connection pools.

---

## Git Commit History Examples
Here are recommended meaningful commit messages matching the progression of the project:

1. `git commit -m "Initial project setup: Initialized workspace folders, configurations, schema script and README.md"`
2. `git commit -m "Implemented task APIs: Setup MVC architecture in backend, task SQL models, and endpoints"`
3. `git commit -m "Added JWT Authentication: Implemented registration, login, JWT verification middleware, and route guard"`
4. `git commit -m "Added Unit Tests: Set up Jest and Supertest suites for auth and task controllers with query mocking"`
5. `git commit -m "Integrated frontend with backend: Built Axios service client with automatic JWT header injection"`
6. `git commit -m "Added React Dashboard: Coded dashboard core list view, pagination controls, status dropdowns, and loading skeletons"`
7. `git commit -m "Added Add Task Page: Implemented task addition form with 20-character client-side description validation"`
8. `git commit -m "Added Search and Pagination: Added real-time debounced title search and server-side page chunking limits"`
9. `git commit -m "Added Dashboard Statistics: Linked stat counter components to the backend metrics collector endpoint"`
10. `git commit -m "Added Dark Mode: Created dark mode selector button with theme persistence via localStorage"`
11. `git commit -m "Updated README: Finished full-stack setup instructions and detailed API schemas documentation"`
