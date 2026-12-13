# 🧪 Event Ticket Booking System: Backend Test Report

![Tests](https://img.shields.io/badge/tests-104%20passed-brightgreen)
![Suites](https://img.shields.io/badge/suites-7%2F7%20passed-brightgreen)
![Statements](https://img.shields.io/badge/statements-85.06%25-green)
![Branches](https://img.shields.io/badge/branches-77.17%25-yellowgreen)
![Functions](https://img.shields.io/badge/functions-96.29%25-brightgreen)
![Lines](https://img.shields.io/badge/lines-85.00%25-green)

Integration tests for the backend API covering authentication, authorization, event management, ticket booking and cancellation, notifications, and user profiles.

> **Result: 7 / 7 test suites passed · 104 / 104 tests passed · 0 failed**

---

## 📋 Table of Contents

- [Tech Stack](#-tech-stack)
- [Results at a Glance](#-results-at-a-glance)
- [Code Coverage](#-code-coverage)
- [Test Suites](#-test-suites)
- [Running the Tests](#-running-the-tests)
- [Viewing the Coverage Report](#-viewing-the-coverage-report)
- [Conclusion](#-conclusion)

---

## 🛠 Tech Stack

| Tool | Purpose |
|---|---|
| **Jest** | JavaScript testing framework |
| **Supertest** | HTTP API integration testing |
| **MongoDB** | Database used during testing |
| **Mongoose** | Database modeling and operations |

---

## 📊 Results at a Glance

| Metric | Total | Passed | Failed |
|---|---:|---:|---:|
| Test suites | 7 | 7 ✅ | 0 |
| Tests | 104 | 104 ✅ | 0 |

---

### 🖼 Test Run Screenshot

![Jest test results showing 7 suites and 104 tests passing](screenshots/test.png)

## 📈 Code Coverage

Generated with Jest.

| Metric | Coverage | Progress |
|---|---:|---|
| Statements | **85.06%** | `█████████████████░░░` |
| Branches | **77.17%** | `███████████████░░░░░` |
| Functions | **96.29%** | `███████████████████░` |
| Lines | **85.00%** | `█████████████████░░░` |

Branch coverage is the lowest of the four metrics, so it is the best place to add extra tests.

---

## 🗂 Test Suites

| # | Suite | File | Focus |
|:-:|---|---|---|
| 1 | Authentication | `auth.test.js` | Registration, login, validation |
| 2 | Auth Middleware | `authMiddleware.test.js` | JWT verification, protected routes |
| 3 | Admin Middleware | `adminMiddleware.test.js` | Admin-only access control |
| 4 | Events | `events.test.js` | Event CRUD, search, filters |
| 5 | Bookings | `bookings.test.js` | Booking, cancellation, seat handling |
| 6 | Notifications | `notifications.test.js` | Create, fetch, mark as read |
| 7 | Profile | `profile.test.js` | Profile and password management |

<details>
<summary><b>🔐 Authentication: <code>auth.test.js</code></b></summary>

- User registration
- User login
- Input validation
- Authentication error handling

</details>

<details>
<summary><b>🛡 Authentication Middleware: <code>authMiddleware.test.js</code></b></summary>

- JWT verification
- Access to protected routes
- Invalid or missing token handling

</details>

<details>
<summary><b>👑 Admin Authorization: <code>adminMiddleware.test.js</code></b></summary>

- Admin access validation
- Rejection of unauthorized users

</details>

<details>
<summary><b>🎪 Event Management: <code>events.test.js</code></b></summary>

- Event creation
- Event listing
- Event searching and filtering
- Event updates and deletion
- Event validation and duplicate event codes
- Admin-only event operations

</details>

<details>
<summary><b>🎟 Booking Management: <code>bookings.test.js</code></b></summary>

- Ticket booking
- Ticket quantity validation
- Available seat validation
- Prevention of booking past events
- Booking history
- Booking updates
- Booking cancellation
- Booking ownership validation
- Prevention of duplicate cancellation
- Seat restoration after cancellation
- Concurrent booking and cancellation scenarios

</details>

<details>
<summary><b>🔔 Notifications: <code>notifications.test.js</code></b></summary>

- Notification creation
- Retrieving notifications
- Marking notifications as read

</details>

<details>
<summary><b>👤 User Profile: <code>profile.test.js</code></b></summary>

- Retrieving user profile
- Updating profile details
- Password management

</details>

---

## ▶️ Running the Tests

Run all backend tests:

```bash
npx jest --runInBand
```

Run with a coverage report:

```bash
npx jest --coverage --runInBand
```

> `--runInBand` runs the suites one after another, which keeps tests that share the database from interfering with each other.

---

## 🔍 Viewing the Coverage Report

Jest writes an HTML report to:

```text
coverage/lcov-report/index.html
```

Open it in a browser to see coverage for each backend file.

### 🖼 Coverage Report Screenshot

![Jest HTML coverage report index page showing coverage for each backend file](screenshots/index.png)

---

## ✅ Conclusion

All 104 tests across the 7 suites pass. They cover the main backend workflows: authentication, authorization, event management, booking operations, notifications, and profile management. The coverage report highlights which files and branches would benefit from additional tests.

**Final result: 7 suites passed · 104 tests passed · 0 failed**