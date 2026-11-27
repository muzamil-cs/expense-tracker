# Personal Expense Tracker

## Project Description

Personal Expense Tracker is a full-stack web application developed to help users manage their daily income and expenses efficiently. The system provides secure user authentication, transaction management, financial summaries, category management, charts, PDF report generation, and an admin panel for managing users, transactions, and categories.

---

## Project Purpose

The purpose of this project is to provide a simple, secure, and user-friendly expense management system where users can monitor their financial activities while administrators can manage the overall system.

---

## Technologies Used

### Frontend
- HTML5
- CSS3
- JavaScript
- Chart.js

### Backend
- Node.js
- Express.js

### Database
- MongoDB
- Mongoose

### Authentication
- JSON Web Token (JWT)
- bcrypt

### Other Libraries
- PDFKit (PDF Report Generation)

---

## Folder Structure

```
WEBAPP_PROJECT_MUZAMIL
│
├── frontend
│   ├── html
│   ├── css
│   ├── js
│   └── assets
│
└── backend
    ├── controllers
    ├── middleware
    ├── models
    ├── routes
    ├── package.json
    ├── package-lock.json
    ├── .env
    └── server.js
```

---

## How to Run the Project

## Environment Setup
Create a `.env` file inside the backend folder:

PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key

### Step 1: Install Dependencies

Open Terminal inside the **backend** folder.

```bash
npm install
```

### Step 2: Start Backend Server

```bash
node server.js
```

Backend Server:

```
http://localhost:5000
```

### Step 3: Run Frontend

Open the **frontend** folder in Visual Studio Code.

Open **index.html** using **Live Server**.

---

## Test Credentials

### Admin Account

**Email**

```
admin@gmail.com
```

**Password**

```
admin123
```

### User Account

Create a new account using the Signup page.

---

## Main Features

- Secure User Registration
- Secure User Login using JWT
- Password Encryption using bcrypt
- User Dashboard
- Income and Expense Management
- Add Transactions
- Edit Transactions
- Delete Transactions
- Search Transactions
- Filter Transactions
- Sort Transactions
- Financial Summary Cards
- Charts and Statistics
- Download PDF Reports
- User Profile Management
- Admin Dashboard
- User Management
- Category Management
- Transaction Management
- MongoDB Database Storage
- Responsive Design

---

## Author

**Name:** Muzamil

**Project:** Personal Expense Tracker

**Course:** Web Techonologies Lab

**Year:** 2026
