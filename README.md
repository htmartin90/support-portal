# Customer Support Request Portal

A full-stack web application that gives users a clear and organized way to submit and track customer support requests.

[View Live Application](https://support-portal-bomz.onrender.com) | [View Portfolio Case Study](https://www.htmartin.dev/support-request-portal)

---

## Demo Login

Use the dedicated test account below to explore the application without creating a new profile.

- **Email:** `test@email.com`
- **Password:** `test1`

---

## Overview

The Customer Support Request Portal replaces scattered support communication with one organized system. Users can create an account, log in, submit categorized requests, review their request history, and open individual requests to view their details and status.

This project was built to strengthen my understanding of how a frontend interface, backend API, and relational database work together in a complete web application.

---

## Features

- User registration and login
- Hashed passwords and server-side sessions
- Structured support request submission
- User-specific request history
- Individual request detail pages
- Request categories, statuses, and timestamps
- Persistent data storage with MySQL
- Environment-based database configuration
- Live deployment through Render

---

## Tech Stack

- HTML
- CSS
- JavaScript
- Node.js
- Express
- MySQL
- bcrypt and express-session
- Render

---

## How It Works

- Express serves the frontend files and handles the application's API routes
- User and request information is stored in a MySQL database
- The database uses a one-to-many relationship, allowing each user to create multiple requests
- The frontend sends and retrieves data through the Express API
- Requests are connected to individual users and displayed in their request history
- Passwords are hashed with bcrypt before they are saved
- Logging in starts a session stored in MySQL, and the browser holds only a signed, HTTP-only cookie
- The API takes the user's ID from the session, so users can only open their own requests
- Environment variables are used to manage the deployed database connection and the `SESSION_SECRET` that signs session cookies

---

## What I Learned

- Connecting a frontend interface to a Node.js and Express backend
- Designing a relational database around users and support requests
- Creating API routes for submitting and retrieving data
- Working with asynchronous requests and database responses
- Organizing a full-stack project into frontend, server, and database components
- Preparing and deploying a database-driven application

---

## Future Improvements

- Create administrative roles for reviewing and managing requests
- Allow support staff to update request statuses
- Add comments and communication within individual requests
- Improve validation, error handling, and accessibility
- Continue refining the experience across different screen sizes

---

## Project Links

- [Live Application](https://support-portal-bomz.onrender.com)
- [Portfolio Case Study](https://www.htmartin.dev/support-request-portal)
