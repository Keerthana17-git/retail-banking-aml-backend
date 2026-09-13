# Retail Banking & AML Transaction Monitoring - Backend

## Overview

Backend REST API for a Retail Banking and Anti-Money Laundering (AML)
Transaction Monitoring system.

The backend provides APIs for authentication, customers, accounts,
transactions and AML alerts.

## Technology Stack

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs
- Jest
- Supertest

## Backend Responsibilities

- REST API development
- JWT-based authentication
- Customer and account APIs
- Transaction APIs
- Database models
- Service layer
- AML alert APIs
- Account and transaction data handling

## Project Structure

```text
src/
├── controllers/
│   ├── accountController.js
│   ├── alertController.js
│   ├── authController.js
│   ├── customerController.js
│   └── transactionController.js
│
├── middleware/
│   └── authMiddleware.js
│
├── models/
│   ├── Account.js
│   ├── Alert.js
│   ├── Customer.js
│   ├── Rule.js
│   └── Transaction.js
│
├── routes/
│   ├── accountRoutes.js
│   ├── alertRoutes.js
│   ├── authRoutes.js
│   ├── customerRoutes.js
│   └── transactionRoutes.js
│
├── services/
│   ├── accountService.js
│   ├── alertService.js
│   ├── authService.js
│   ├── customerService.js
│   ├── transactionService.js
│   └── amlEngine.js
│
├── app.js
└── server.js