# API Contract

Base URL (local): `http://localhost:5001`
All request and response bodies are JSON.
All errors use this format: `{ "error": "message" }`

---

## Health

### GET /api/health
Response `200`:
```json
{ "status": "ok" }
```

---

## Auth

### POST /api/auth/signup
Request:
```json
{ "name": "Riya", "email": "riya@mail.com", "password": "secret123" }
```
Response `201`:
```json
{
  "message": "Signup successful",
  "token": "jwt-token",
  "user": { "id": "1", "name": "Riya", "email": "riya@mail.com", "createdAt": "2026-12-22T10:00:00.000Z" }
}
```
Errors: `400` (validation), `409` (`{ "error": "Email already registered" }`)

### POST /api/auth/login
Request:
```json
{ "email": "riya@mail.com", "password": "secret123" }
```
Response `200`:
```json
{
  "message": "Login successful",
  "token": "jwt-token",
  "user": { "id": "1", "name": "Riya", "email": "riya@mail.com", "createdAt": "2026-12-22T10:00:00.000Z" }
}
```
Errors: `401` (`{ "error": "Invalid email or password" }`)

### GET /api/auth/me
Header: `Authorization: Bearer <token>`
Response `200`:
```json
{ "user": { "id": "1", "name": "Riya", "email": "riya@mail.com" } }
```
Errors: `401` (`{ "error": "Login required" }` or `{ "error": "Invalid token" }`)

---

## Profile

### GET /api/profile
Header: `Authorization: Bearer <token>`
Response `200` (no profile yet):
```json
{ "profile": null }
```
Response `200` (profile exists):
```json
{
  "profile": {
    "id": "cuid",
    "userId": "1",
    "budgetMin": 5000,
    "budgetMax": 12000,
    "area": "Gomti Nagar",
    "sleepType": "early",
    "cleanliness": 4,
    "food": "veg",
    "smoking": false,
    "drinking": false,
    "guestPolicy": "sometimes",
    "createdAt": "2026-12-22T10:19:24.028Z",
    "updatedAt": "2026-12-22T10:19:24.028Z"
  }
}
```
Errors: `401`

### PUT /api/profile
Header: `Authorization: Bearer <token>`
Request:
```json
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
```
Response `200`: `{ "profile": { ...same fields, "id", "userId", "createdAt", "updatedAt" } }`

Validation rules:
- `budgetMin`, `budgetMax`: integers, `>= 0`
- `budgetMin <= budgetMax`
- `area`: string, 2 to 100 characters
- `sleepType`: `"early"` or `"night"`
- `cleanliness`: integer, `1` to `5`
- `food`: `"veg"` or `"nonveg"`
- `smoking`, `drinking`: boolean
- `guestPolicy`: `"rare"`, `"sometimes"` or `"often"`

Errors: `400` (validation), `401` (auth)

---

## Matches

### GET /api/matches
Header: `Authorization: Bearer <token>`
Response `200`:
```json
{
  "matches": [
    {
      "user": { "id": "2", "name": "Aman" },
      "score": 82,
      "profile": {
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
    }
  ]
}
```

Rules:
- The current user is never included in the list.
- Users without a profile are not included.
- Users whose budget range does not overlap with mine are hidden (hard filter).
- The list is sorted by `score`, highest first.
- `score` is an integer from `0` to `100`.
- `passwordHash` and `email` are never returned.
- If the current user has no profile, return `{ "matches": [] }`.

Score weights (total 100):

| Factor | Weight | Rule |
|---|---|---|
| Budget overlap | 25 | Overlap of the two ranges, relative to the smaller range |
| Sleep schedule | 20 | Same sleep type = full score, different = 0 |
| Cleanliness | 20 | `20 * (1 - abs(a - b) / 4)` |
| Food + smoking + drinking | 15 | 5 points each for food, smoking, drinking matching |
| Area | 10 | Same area (case-insensitive) = full score, else 0 |
| Guest policy | 10 | Same = full score, else 5 if adjacent (rare↔sometimes or sometimes↔often), else 0 |

Errors: `401` (`{ "error": "Login required" }` or `{ "error": "Invalid token" }`)

---

## Error format (all endpoints)
```json
{ "error": "message" }
```
Status codes: `400` validation, `401` auth, `409` conflict, `500` server error.

---

## Listings

All listing endpoints need `Authorization: Bearer <token>`.

Listing object:
```json
{
  "id": "cuid",
  "ownerId": "userId",
  "owner": { "id": "userId", "name": "Riya" },
  "title": "Single room near metro",
  "rent": 7000,
  "area": "Gomti Nagar",
  "address": "12, Vibhuti Khand",
  "amenities": ["WiFi", "AC"],
  "photoUrl": null,
  "createdAt": "2026-12-23T10:00:00.000Z",
  "updatedAt": "2026-12-23T10:00:00.000Z"
}
```

| Method and path | Success response |
|---|---|
| `GET /api/listings?area=gomti` | `200 { "listings": [ ... ] }`, newest first; `area` is optional, partial, case-insensitive |
| `GET /api/listings/mine` | `200 { "listings": [ ... ] }` |
| `POST /api/listings` | `201 { "listing": { ... } }` |
| `PUT /api/listings/:id` | `200 { "listing": { ... } }` |
| `DELETE /api/listings/:id` | `200 { "message": "Listing deleted" }` |

Request body for POST and PUT (all fields are sent in both):
```json
{
  "title": "Single room near metro",
  "rent": 7000,
  "area": "Gomti Nagar",
  "address": "12, Vibhuti Khand",
  "amenities": ["WiFi", "AC"],
  "photoUrl": null
}
```

Validation:
- `title`: 3 to 100 characters
- `rent`: integer greater than 0
- `area`: 2 to 100 characters
- `address`: 5 to 200 characters
- `amenities`: array of strings (can be empty)
- `photoUrl`: `null` or a URL starting with `http://` or `https://`

Rules:
- `ownerId` always comes from the token, never from the body.
- Only the owner can update or delete a listing.
- `email` and `passwordHash` are never returned.

Errors (`{ "error": "message" }`): `400` validation, `401` auth, `403` not the owner, `404` listing not found.