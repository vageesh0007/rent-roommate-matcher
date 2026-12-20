# API Contract

## GET /api/health
Response: { "status": "ok" }

## POST /api/auth/signup
Request:  { "name": "Riya", "email": "riya@mail.com", "password": "secret123" }
Response: { "token": "...", "user": { "id": "1", "name": "Riya", "email": "riya@mail.com" } }

## POST /api/auth/login
Request:  { "email": "riya@mail.com", "password": "secret123" }
Response: { "token": "...", "user": { "id": "1", "name": "Riya", "email": "riya@mail.com" } }

## GET /api/auth/me
Header:   Authorization: Bearer <token>
Response: { "user": { "id": "1", "name": "Riya", "email": "riya@mail.com" } }

## Errors (sab endpoints)
{ "error": "Email already registered" }
Status: 400 (validation), 401 (wrong login ya token nahi), 409 (email exists)