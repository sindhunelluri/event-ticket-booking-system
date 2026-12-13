<div align="center">

# Event Ticket Booking System

**Discover events. Book tickets. Manage reservations.**

A full-stack event booking platform with JWT authentication, role-based access, and an admin console.

**Live app:** [event-booking-system-app.vercel.app](https://event-booking-system-app.vercel.app/)

<p>
  <a href="https://event-booking-system-app.vercel.app/">
    <img src="https://img.shields.io/badge/Live%20Demo-5b4bff?style=for-the-badge" alt="Live Demo"/>
  </a>
  <a href="https://event-ticket-booking-system-api.vercel.app/">
    <img src="https://img.shields.io/badge/Backend%20API-14152b?style=for-the-badge" alt="Backend API"/>
  </a>
  <a href="https://event-ticket-booking-system-api.vercel.app/api/health">
    <img src="https://img.shields.io/badge/API%20Health-17794a?style=for-the-badge" alt="API Health"/>
  </a>
</p>

<p>
  <img src="https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React"/>
  <img src="https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite"/>
  <img src="https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=node.js&logoColor=white" alt="Node.js"/>
  <img src="https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=white" alt="Express"/>
  <img src="https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white" alt="MongoDB"/>
  <img src="https://img.shields.io/badge/JWT-000000?style=flat-square&logo=jsonwebtokens&logoColor=white" alt="JWT"/>
  <img src="https://img.shields.io/badge/Jest-C21325?style=flat-square&logo=jest&logoColor=white" alt="Jest"/>
  <img src="https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white" alt="Vercel"/>
</p>

<p>
  <a href="#overview">Overview</a> ·
  <a href="#screenshots">Screenshots</a> ·
  <a href="#features">Features</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#api-reference">API</a> ·
  <a href="#security-and-data-integrity">Security</a> ·
  <a href="#getting-started">Setup</a> ·
  <a href="#testing">Testing</a> ·
  <a href="#deployment">Deployment</a>
</p>

</div>

---

## At a Glance

<div align="center">

| Tests | Roles | Deployments | Database |
| :---: | :---: | :---: | :---: |
| **94** passing<br>across 7 suites | **2**<br>USER · ADMIN | **2**<br>Frontend · Backend | **MongoDB**<br>Mongoose · Transactions |

</div>

---
## Try It

Open the [live app](https://event-booking-system-app.vercel.app/) and register a new account, or use the demo account:

- Email: `demo@gmail.com`
- Password: `Demo@1234`

---

## Screenshots

<table>
<tr>
<td width="33%" align="center">
  <img src="screenshots/LandingPage.png" width="100%" alt="Landing page"/>
  <br/><sub><b>Landing page</b></sub>
</td>
<td width="33%" align="center">
  <img src="screenshots/Welcome%20Dashboard.png" width="100%" alt="Dashboard"/>
  <br/><sub><b>Dashboard</b></sub>
</td>
<td width="33%" align="center">
  <img src="screenshots/ExploreEvents.png" width="100%" alt="Explore events"/>
  <br/><sub><b>Explore events</b></sub>
</td>
</tr>
</table>

<details>
<summary><b>View all screenshots</b></summary>
<br/>

<table>
<tr>
<td width="33%" align="center">
  <img src="screenshots/Login%20Page.png" width="100%" alt="Login"/>
  <br/><sub><b>Login</b></sub>
</td>
<td width="33%" align="center">
  <img src="screenshots/Register.png" width="100%" alt="Register"/>
  <br/><sub><b>Register</b></sub>
</td>
<td width="33%" align="center">
  <img src="screenshots/Dashboard.png" width="100%" alt="Dashboard, overview"/>
  <br/><sub><b>Dashboard, overview</b></sub>
</td>
</tr>
<tr>
<td width="33%" align="center">
  <img src="screenshots/Dashboard1.png" width="100%" alt="Dashboard, more"/>
  <br/><sub><b>Dashboard, more</b></sub>
</td>
<td width="33%" align="center">
  <img src="screenshots/upcoming%20events.png" width="100%" alt="Upcoming events"/>
  <br/><sub><b>Upcoming events</b></sub>
</td>
<td width="33%" align="center">
  <img src="screenshots/Confirm%20Booking.png" width="100%" alt="Confirm booking"/>
  <br/><sub><b>Confirm booking</b></sub>
</td>
</tr>
<tr>
<td width="33%" align="center">
  <img src="screenshots/My%20bookings.png" width="100%" alt="My bookings"/>
  <br/><sub><b>My bookings</b></sub>
</td>
<td width="33%" align="center">
  <img src="screenshots/Edit%20Booking.png" width="100%" alt="Edit booking"/>
  <br/><sub><b>Edit booking</b></sub>
</td>
<td width="33%" align="center">
  <img src="screenshots/Saved%20Events.png" width="100%" alt="Saved events"/>
  <br/><sub><b>Saved events</b></sub>
</td>
</tr>
<tr>
<td width="33%" align="center">
  <img src="screenshots/Notification.png" width="100%" alt="Notifications"/>
  <br/><sub><b>Notifications</b></sub>
</td>
<td width="33%" align="center">
  <img src="screenshots/My%20Profile.png" width="100%" alt="My profile"/>
  <br/><sub><b>My profile</b></sub>
</td>
<td width="33%" align="center">
  <img src="screenshots/Theme.png" width="100%" alt="Light and dark themes"/>
  <br/><sub><b>Light and dark themes</b></sub>
</td>
</tr>
</table>

<h3 align="center"> Admin Console</h3>

<table>
<tr>
<td width="33%" align="center">
  <img src="screenshots/Admin%20Dashboard.png" width="100%" alt="Admin dashboard"/>
  <br/><sub><b>Admin dashboard</b></sub>
</td>
<td width="33%" align="center">
  <img src="screenshots/Manage%20Events.png" width="100%" alt="Manage events"/>
  <br/><sub><b>Manage events</b></sub>
</td>
<td width="33%" align="center">
  <img src="screenshots/Create%20Event.png" width="100%" alt="Create event"/>
  <br/><sub><b>Create event</b></sub>
</td>
</tr>
</table>

</details>

---

## Overview

The Event Ticket Booking System allows users to discover upcoming events, book tickets, and manage their reservations through a personal dashboard. Administrators can create and manage events, update ticket availability, and view event and booking information through a protected admin console.

| Area | Details |
| --- | --- |
| **Live demo**      | [event-booking-system-app.vercel.app](https://event-booking-system-app.vercel.app/) |
| **REST API**       | Node.js and Express, organized into routes, controllers, and models |
| **Authentication** | JWT authentication with role-based authorization                    |
| **Database**       | MongoDB with Mongoose and seat availability management              |
| **Testing**        | Automated backend tests using Jest and Supertest                    |
| **Deployment**     | Separate frontend and backend deployments on Vercel                 |

---

## Features

### User Features

- Secure registration and login
- Browse, search, filter, and sort events
- Book tickets with automatic total price calculation
- View, edit, and cancel bookings
- Save favourite events in browser local storage
- Receive in-app booking notifications
- View and print booking confirmations
- Update profile details and change password
- Dashboard with calendar, booking summary, and recent reservations

### Admin Features

- Create, update, and delete events
- Add seats to existing events
- Manage event details and ticket availability
- View event and booking information
- Access a protected admin dashboard

### Interface and Experience

- Responsive dashboard and navigation
- Light and dark themes
- Featured events carousel
- Loading skeletons and toast notifications
- Event countdowns and sold-out indicators
- Custom animated cursor

---

## Architecture

```mermaid
flowchart TD
    A[React Frontend] -->|HTTP Requests and JWT| B[Express API]
    B --> C{Authentication Required?}
    C -->|Yes| D[Authentication Middleware]
    D --> E{Admin Route?}
    E -->|Yes| F[Admin Middleware]
    E -->|No| G[Controller]
    F --> G
    C -->|No| G
    G --> H[Mongoose Models]
    H --> I[(MongoDB)]
```

**Request flow**

1. The frontend sends API requests to the Express backend.
2. Protected requests include a JWT in the `Authorization` header.
3. Authentication middleware verifies the token.
4. Admin middleware checks the user's role for admin-only operations.
5. Controllers process requests and interact with MongoDB through Mongoose.
6. The backend returns a JSON response to the frontend.

### Booking Workflow

```mermaid
sequenceDiagram
    actor User
    participant UI as React Frontend
    participant API as Express Backend
    participant DB as MongoDB

    User->>UI: Select event and ticket quantity
    UI->>UI: Calculate total price
    User->>UI: Confirm booking
    UI->>API: POST /api/events/:id/book
    API->>DB: Check and conditionally update available seats
    API->>DB: Create booking
    API->>DB: Create notification
    API-->>UI: Booking response
    UI-->>User: Display booking confirmation
```

---

## API Reference

**Base URLs**

| Environment | URL                                                  |
| ----------- | ---------------------------------------------------- |
| Local       | `http://localhost:5000`                              |
| Production  | `https://event-ticket-booking-system-api.vercel.app` |

> [!NOTE]
> Protected endpoints require the header `Authorization: Bearer <token>`.

<details open>
<summary><b>Authentication</b></summary>

| Method | Endpoint             | Access | Purpose             |
| ------ | -------------------- | ------ | ------------------- |
| `POST` | `/api/auth/register` | Public | Register a new user |
| `POST` | `/api/auth/login`    | Public | Log in              |

</details>

<details open>
<summary><b>Events</b></summary>

| Method   | Endpoint                    | Access | Purpose                  |
| -------- | --------------------------- | ------ | ------------------------ |
| `GET`    | `/api/events`               | Public | List events              |
| `GET`    | `/api/events/search`        | Public | Search and filter events |
| `POST`   | `/api/events`               | Admin  | Create an event          |
| `PUT`    | `/api/events/:id`           | Admin  | Update an event          |
| `DELETE` | `/api/events/:id`           | Admin  | Delete an event          |
| `POST`   | `/api/events/:id/add-seats` | Admin  | Add available seats      |
| `POST`   | `/api/events/:id/book`      | User   | Book tickets             |

</details>

<details open>
<summary><b>Bookings</b></summary>

| Method | Endpoint                   | Access | Purpose                    |
| ------ | -------------------------- | ------ | -------------------------- |
| `GET`  | `/api/bookings/me`         | User   | Retrieve personal bookings |
| `PUT`  | `/api/bookings/:id`        | User   | Update a booking           |
| `POST` | `/api/bookings/:id/cancel` | User   | Cancel a booking           |

</details>

<details>
<summary><b>Users and Notifications</b></summary>

| Method  | Endpoint                      | Access | Purpose                |
| ------- | ----------------------------- | ------ | ---------------------- |
| `GET`   | `/api/users/me`               | User   | Retrieve profile       |
| `PUT`   | `/api/users/me`               | User   | Update profile         |
| `PUT`   | `/api/users/me/password`      | User   | Change password        |
| `GET`   | `/api/notifications`          | User   | Retrieve notifications |
| `PATCH` | `/api/notifications/read-all` | User   | Mark all as read       |
| `PATCH` | `/api/notifications/:id/read` | User   | Mark one as read       |

</details>

<details>
<summary><b>Health</b></summary>

| Method | Endpoint      | Access | Purpose          |
| ------ | ------------- | ------ | ---------------- |
| `GET`  | `/api/health` | Public | Check API status |

</details>

---

## Security and Data Integrity

| Area | Practice |
| --- | ------------------------------------------------------------------------------------------------------------- |
| **Password storage** | Passwords are hashed using **bcryptjs**                                                                       |
| **Authentication** | **JWT authentication** protects private API routes                                                            |
| **Authorization** | **Role-based authorization** restricts admin operations                                                       |
| **Validation** | Request data is validated in backend controllers                                                              |
| **Transactions** | Booking updates and cancellations use **MongoDB transactions** to maintain booking and seat-count consistency |
| **Concurrency** | Booking uses a **conditional atomic seat update** to help prevent overselling during concurrent requests      |
| **Secrets** | Database credentials and JWT secrets are stored in **environment variables**                                  |

---

## Technology Stack

| Layer              | Technologies            |
| ------------------ | ----------------------- |
| **Frontend**       | React, Vite, JavaScript |
| **Routing**        | React Router            |
| **Styling**        | CSS                     |
| **Backend**        | Node.js, Express.js     |
| **Database**       | MongoDB, Mongoose       |
| **Authentication** | JWT, bcryptjs           |
| **Testing**        | Jest, Supertest         |
| **Deployment**     | Vercel                  |

---

## Project Structure

<details>
<summary><b>Click to expand the folder tree</b></summary>

```text
event-ticket-booking-system/
├── backend/
│   ├── server.js
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── bookingController.js
│   │   │   ├── eventController.js
│   │   │   ├── notificationController.js
│   │   │   └── userController.js
│   │   ├── middleware/
│   │   │   ├── adminMiddleware.js
│   │   │   └── authMiddleware.js
│   │   ├── models/
│   │   │   ├── Booking.js
│   │   │   ├── Event.js
│   │   │   ├── Notification.js
│   │   │   └── User.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── bookingRoutes.js
│   │   │   ├── eventRoutes.js
│   │   │   ├── notificationRoutes.js
│   │   │   └── userRoutes.js
│   │   └── app.js
│   └── tests/
│       └── integration/
│           ├── adminMiddleware.test.js
│           ├── auth.test.js
│           ├── authMiddleware.test.js
│           ├── bookings.test.js
│           ├── events.test.js
│           ├── notifications.test.js
│           └── profile.test.js
├── frontend/
│   ├── public/
│   └── src/
│       ├── api/
│       ├── assets/
│       ├── components/
│       ├── context/
│       ├── layouts/
│       ├── pages/
│       ├── App.jsx
│       ├── App.css
│       ├── index.css
│       └── main.jsx
├── index.js
├── jest.config.js
├── package.json
├── package-lock.json
└── README.md
```

</details>

---

## Getting Started

**Prerequisites:** Node.js, npm, and a MongoDB database.

### Step 1. Clone the repository

```bash
git clone https://github.com/sindhunelluri/event-ticket-booking-system.git
cd event-ticket-booking-system
```

### Step 2. Install dependencies

```bash
# Backend (project root)
npm install

# Frontend
cd frontend
npm install
cd ..
```

### Step 3. Configure environment variables

Create a `.env` file in the **project root**:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
```

Create another `.env` file inside the **frontend/** directory:

```env
VITE_API_BASE_URL=http://localhost:5000
```

> [!WARNING]
> Never commit `.env` files or expose backend secrets through frontend environment variables.

### Step 4. Run the application

Open two terminals.

**Terminal 1 – Backend (project root)**

```bash
npm run dev
```

**Terminal 2 – Frontend**

```bash
cd frontend
npm run dev
```

Open the URL shown by Vite, usually `http://localhost:5173`.

---

## Testing

The backend is tested using **Jest** and **Supertest**.

<div align="center">

**7 test suites  ·  94 tests passing**

</div>

| Area covered | Status |
| --- | :---: |
| Authentication and registration | Covered |
| Authentication middleware       | Covered |
| Admin authorization             | Covered |
| Event management                | Covered |
| Ticket booking and cancellation | Covered |
| Notifications                   | Covered |
| User profile management         | Covered |

Run the tests from the project root:

```bash
npm test
```

Generate a test coverage report:

```bash
npm run test:coverage
```

---

## Deployment

The application is deployed through two separate Vercel projects.

| Project      | Root directory  | Live URL                                                             | Environment variables                                                  |
| ------------ | --------------- | -------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| **Frontend** | `frontend`      | [event-booking-system-app.vercel.app](https://event-booking-system-app.vercel.app/) | `VITE_API_BASE_URL=https://event-ticket-booking-system-api.vercel.app` |
| **Backend**  | Repository root | [event-ticket-booking-system-api.vercel.app](https://event-ticket-booking-system-api.vercel.app/) | `MONGO_URI`, `JWT_SECRET`                                              |                                             |

> [!TIP]
> After changing environment variables, redeploy the corresponding Vercel project so the changes take effect.

---

## Limitations and Roadmap

The current version does not include payment processing or QR-code ticket verification.

- [ ] Payment gateway integration
- [ ] QR-code ticket generation and scanning
- [ ] Email booking confirmations
- [ ] Push notifications
- [ ] Admin analytics and reporting
- [ ] Additional API security hardening

---

## My AI Usage

### AI Tools Used
- ChatGPT (OpenAI)
- Claude (Anthropic)

### How I Used AI

**ChatGPT – Backend Development and Testing**
- Understanding assessment requirements and planning backend tasks.
- Implementing and understanding REST APIs, authentication, JWT, and role-based authorization.
- Debugging backend errors and reviewing API logic.
- Reviewing integration tests and identifying missing test scenarios.
- Understanding Jest, Supertest, and code coverage results.

**Claude – Frontend Development**
- Developing React components and application pages.
- Improving page layouts, styling, and responsive design.
- Refining the user interface and user experience.
- Debugging frontend issues and improving existing components.

### My Reflection

AI tools helped me understand concepts, investigate errors, and complete development tasks more efficiently. ChatGPT supported my backend development and testing, while Claude assisted with frontend development and UI improvements.

I reviewed and adapted AI-generated suggestions to match my project requirements. I also ran the application and tests to verify the implementation rather than relying blindly on generated code.

This experience taught me that AI is a useful development assistant, but understanding the code, making decisions, and validating the final result remain the developer's responsibility.

## Author

<div align="center">

<a href="https://github.com/sindhunelluri">
  <img src="https://github.com/sindhunelluri.png?size=160" width="96" height="96" alt="Sindhu Nelluri" style="border-radius:50%"/>
</a>

### Sindhu Nelluri

Aspiring Software Engineer · B.Tech in Information Technology

<p>
  <a href="https://github.com/sindhunelluri">
    <img src="https://img.shields.io/badge/GitHub-sindhunelluri-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub"/>
  </a>
  <a href="https://github.com/sindhunelluri?tab=repositories">
    <img src="https://img.shields.io/badge/More%20Projects-5b4bff?style=for-the-badge" alt="More Projects"/>
  </a>
</p>

<br/>

**Found this project useful?**
Give it a star on [GitHub](https://github.com/sindhunelluri/event-ticket-booking-system) and share your feedback.

<sub>Built with React, Node.js, and MongoDB</sub>

</div>