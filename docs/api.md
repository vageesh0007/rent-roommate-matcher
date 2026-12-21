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

## GET /api/profile
Header:   Authorization: Bearer <token>
Response: { "profile": null }  ya  { "profile": { ...fields } }

## PUT /api/profile
Header:   Authorization: Bearer <token>
Request:
{
  "budgetMin": 5000,
  "budgetMax": 12000,
  "area": "Gomti Nagar",
  "sleepType": "early",
  "cleanliness": 4,
  "food": "veg",
  "smoking": false,
  "drinking": false,
  "guestPolicy": "sometimes"
}
Response: { "profile": { ...same fields, "userId": "..." } }

## Allowed values
sleepType: "early" | "night"
food: "veg" | "nonveg"
guestPolicy: "rare" | "sometimes" | "often"
cleanliness: 1 to 5
budgetMin <= budgetMax