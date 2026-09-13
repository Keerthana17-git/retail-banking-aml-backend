# Retail Banking & AML - Backend API Documentation

## Backend URL

http://localhost:3000

## API Base URL

http://localhost:3000/api

---

## 1. Authentication

### Login

POST `/api/auth/login`

Request:

```json
{
  "email": "user@example.com",
  "password": "password"
}