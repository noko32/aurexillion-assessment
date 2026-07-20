# Support Ticket Dashboard

This is a full-stack support ticket dashboard built for the Aurexillion Technical Assessment. It includes a Next.js frontend, a backend REST API with request validation, and PostgreSQL storage managed via Docker Compose.

The setup is packaged inside Docker to make it quick and easy to run without needing to install local dependencies.

---

## Tech Stack & Architecture

The application is structured as a unified monorepo to make development and evaluation straightforward.

*   **Frontend & API:** Next.js 16 (App Router) with TypeScript. Packaging the React components and the backend API route handlers in a single project allows us to share types and validation schemas directly.
*   **Database & Query Builder:** PostgreSQL and Drizzle ORM. Drizzle is used as a light SQL query builder that provides type safety without the overhead or abstraction of a full ORM. It generates standard SQL migrations that are committed to the repository for tracking schema changes.
*   **Styling:** Tailwind CSS with support for dark mode and responsive layouts.
*   **Validation:** Zod schemas are used on both the client and server to validate inputs (like email formats and required fields) before database queries are run.
*   **Containerization:** Docker Compose is configured to isolate both the Next.js app and the PostgreSQL database.
*   **Testing:** Vitest is used for API and validation integration tests.

---

## Quick Start (Docker Compose)

Running the application with Docker Compose handles database setup, runs migrations, seeds initial data, and starts the web server automatically.

### Prerequisites
*   Docker and Docker Compose installed and running.

### 1. Copy Environment Variables
Create a `.env` file in the root directory:
```bash
cp .env.example .env
```
The default environment variables work out of the box with Docker.

### 2. Start the Application
Run the compose command:
```bash
docker compose up --build
```

### 3. Access the Dashboard
Once the startup process finishes, open your browser and go to:
*   **Web App:** http://localhost:3000
*   **Postgres Port:** The internal database port (5432) is mapped to port 54322 on the host machine to avoid collisions with any existing Postgres servers running on your system.

---

## Local Manual Setup

If you want to run the Next.js server locally and use Docker only for the database, follow these steps:

### 1. Start Postgres Only
```bash
docker compose up db -d
```

### 2. Install, Migrate, and Seed
```bash
npm install && npm run db:setup
```

### 3. Start the Dev Server
```bash
npm run dev
```
Open http://localhost:3001 in your browser.

---

## Running Tests

The test suite includes 20 integration and unit tests that cover schema validation, collection fetching, ticket creation, status updates, and the comments timeline. The database queries are mocked, so the tests run instantly without needing a running database container:

```bash
npm run test
```

---

## Technical Decisions & Trade-offs

### 1. Right-Aligned Detail Drawer
Instead of splitting the screen with a persistent panel, which squishes list rows and makes Kanban columns too narrow to read, clicking a ticket opens a right-aligned slide-over drawer. This keeps the list and its scroll state intact while letting the user inspect detailed descriptions. The active ticket state is bound to URL query parameters (e.g. `?ticketId=t1`) so reload and deep-linking preserve the active view.

### 2. Responsive Layout for Table and Kanban views
*   **Table View:** On mobile viewports, the rows collapse into stacked vertical cards to prevent horizontal scrolling.
*   **Kanban View:** Standard multi-column boards are hard to read on mobile. On screens under 768px wide, the columns are replaced with a tabbed switch so the user can focus on one column (Open, In Progress, or Resolved) at a time.

### 3. Accessible HTML5 Drag-and-Drop
The Kanban board is built using native browser HTML5 drag-and-drop events, avoiding large third-party drag-and-drop packages. Standard select elements are included on both views to satisfy keyboard accessibility and WCAG guidelines.

### 4. Optimistic State Updates with Rollback
When updating a ticket status, the UI updates immediately to prevent latency or loading freezes. If the backend API fails to update the status, a transactional rollback reverses the status to its previous server-confirmed state and displays a failure notification toast.

### 5. Normalized Database Design
Instead of storing duplicate customer information on every ticket, the schema separates data into a `customers` table (with unique email tracking) and a `tickets` table linked by a foreign key. The backend API handles looking up or creating the customer record first and then flattening the returned data so the client receives the expected schema cleanly.

### 6. Dynamic Faceted Counts
The filter dropdown options show real-time item counts that update as the search query changes. This prevents a user from selecting a filter combination that has zero results.

### 7. Node-Based Bootstrap for Docker
To avoid line-ending issues (CRLF to LF) when cloning repositories on Windows machines, the Docker entrypoint and database wait-loop are managed through a cross-platform Node.js script instead of a bash script.

---

## Future Improvements

If I had more time, I would focus on:
1.  **WebSocket Integration:** Adding real-time status updates so columns sync automatically when different team members make changes.
2.  **Activity Logs:** Adding history tracking to record status transitions and comments left by support staff.
3.  **Pagination and Sorting:** Implementing cursor-based pagination for the fetch route to handle large datasets.
