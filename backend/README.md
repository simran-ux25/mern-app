# 🏦 Project: Build a Functional Banking System Backend

---

## 🔧 Tech Stack

- **Backend**: Express.js (Node.js)
- **Database**: MySQL
- **API Testing**: Postman
- **Version Control**: Git + GitHub

---

## 🧠 Learning Outcomes

By completing this assignment, you will:

- Understand REST API architecture
- Implement user authentication and authorization
- Perform secure database transactions
- Practice database backup techniques
- Use Git and GitHub for version control
- Write and run basic unit and E2E tests using Postman

---

## 🧩 Assignment Breakdown

### ✅ Part 0: Project Setup & Git Introduction

**Objective**: Initialize the project with Git and push to GitHub

**Tasks**:
- Install Node.js and MySQL
- Initialize Node.jnodes project using `npm`
- Setup Git, create a repository, and push project to GitHub

**Resources**:
- [Git & GitHub Crash Course – Traversy Media](https://www.youtube.com/watch?v=SWYqp7iY_Tc)
- [How to Setup Node.js Project](https://nodejs.dev/en/learn)

---

### ✅ Part 1: Setup Express Server

**Objective**: Create a basic Express server with routes

**Tasks**:
- Install Express
- Create basic routes: `GET /`, `GET /status`

**Resources**:
- [Express.js Docs](https://expressjs.com/en/starter/hello-world.html)
- [Node.js + Express Beginner Guide](https://developer.mozilla.org/en-US/docs/Learn/Server-side/Express_Nodejs)

---

### ✅ Part 2: Design the Database Schema

**Objective**: Design & set up MySQL schema for a banking system

**Tables**:
- `users`: id, name, email, password (hashed)
- `accounts`: id, user_id, balance
- `transactions`: id, from_account, to_account, amount, type, timestamp

**Tasks**:
- Install MySQL locally or use [DB Fiddle](https://www.db-fiddle.com/) for prototyping
- Create tables and relationships
- Connect Express app to MySQL using `mysql2` or `sequelize`

**Resources**:
- [MySQL Tutorial](https://www.w3schools.com/mysql/)
- [Using mysql2 with Node.js](https://www.npmjs.com/package/mysql2)

---

### ✅ Part 3: REST API Development - CRUD Operations

**Objective**: Implement basic APIs for users and accounts

**Endpoints**:
- `POST /users` – Create user
- `GET /users/:id` – Get user info
- `POST /accounts` – Create account
- `GET /accounts/:id` – Get account balance

**Resources**:
- [REST API Design](https://restfulapi.net/)
- [Postman Intro](https://learning.postman.com/docs/getting-started/introduction/)

---

### ✅ Part 4: Authentication and Authorization

**Objective**: Add secure login and access control using JWT

**Tasks**:
- Hash user passwords with bcrypt
- Implement login: `POST /login`
- Issue JWT tokens
- Secure routes using middleware

**Resources**:
- [JWT Auth in Node.js](https://www.digitalocean.com/community/tutorials/nodejs-jwt-expressjs)
- [bcrypt npm](https://www.npmjs.com/package/bcrypt)

---

### ✅ Part 5: Implement Transactions API with DB Safety

**Objective**: Add endpoints for secure money transfer between accounts

**Endpoints**:
- `POST /transactions/transfer` – Transfer money
- `GET /transactions/:accountId` – View transaction history

**Tasks**:
- Wrap transfer logic in SQL transactions (atomic operations)
- Validate sufficient balance

**Resources**:
- [MySQL Transactions](https://www.geeksforgeeks.org/transaction-control-in-sql/)
- [Node MySQL Transactions](https://stackoverflow.com/questions/61719626/transactions-in-node-js-with-mysql)

---

### ✅ Part 6: Database Backup & Restore

**Objective**: Enable DB backup & restore

**Tasks**:
- Use `mysqldump` to backup
- Write a backup script (manual or cron-based)
- Demonstrate restoring from backup

**Resources**:
- [Backup MySQL with mysqldump](https://www.digitalocean.com/community/tutorials/how-to-back-up-and-restore-a-mysql-database-on-ubuntu-20-04)
- [Schedule Cron Jobs (Optional)](https://crontab.guru/)

---

### ✅ Part 7: Write Unit & E2E Tests Using Postman

**Objective**: Validate API with tests

**Tasks**:
- Use Postman to write tests for login, account balance, transfers
- Organize tests in collections
- Run tests with Postman CLI (`newman`)

**Resources**:
- [Postman Test Scripts](https://learning.postman.com/docs/writing-scripts/script-references/test-examples/)
- [Newman CLI](https://www.npmjs.com/package/newman)

---

### ✅ Part 8: Final Project Submission & Demo

**Checklist**:
- Code pushed to GitHub with commits
- Postman collection exported
- README with:
  - Setup instructions
  - API documentation
  - ER Diagram
  - Sample screenshots or demo

---

## 🎓 Bonus (Optional)

- Add role-based access control (Admin vs User)
- Add OTP-based login or Two-Factor Authentication
- Add support for currency conversion

---