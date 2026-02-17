# TaskFlow Lite API Docs

Base URL: `http://localhost:5001/api`

## Auth

### POST `/auth/register`
Create account and return JWT.

Request:
```json
{
  "name": "Demo User",
  "email": "demo@example.com",
  "password": "secret123"
}
```

Response `201`:
```json
{
  "message": "User registered successfully",
  "user": {
    "id": "clx...",
    "name": "Demo User",
    "email": "demo@example.com"
  },
  "token": "<jwt>"
}
```

### POST `/auth/login`
Login and return JWT.

Request:
```json
{
  "email": "demo@example.com",
  "password": "secret123"
}
```

## User

### GET `/users/profile` (Protected)
Header:
`Authorization: Bearer <jwt>`

### PUT `/users/profile` (Protected)
Update name/email/password (any subset).

Request:
```json
{
  "name": "Updated User",
  "email": "updated@example.com",
  "password": "newsecret123"
}
```

## Tasks

### POST `/tasks` (Protected)
Request:
```json
{
  "title": "Ship assignment",
  "description": "Finish and push code",
  "status": "pending"
}
```

### GET `/tasks` (Protected)
Returns tasks for logged-in user.

### PUT `/tasks/:id` (Protected)
Request:
```json
{
  "title": "Ship assignment v2",
  "status": "completed"
}
```

### DELETE `/tasks/:id` (Protected)
Deletes task belonging to logged-in user.

## Common Error Responses
- `400`: Validation error
- `401`: Unauthorized/token invalid
- `404`: Resource not found
- `409`: Duplicate email
- `500`: Internal server error
