# Instagram Mini Clone

Express + Prisma + PostgreSQL API with a Next.js frontend. Supports auth, following, posting, likes, comments, feed, profiles, and user search.

## Features
- Signup/login with hashed passwords and JWT auth (Bearer tokens).
- Follow/unfollow users by id or username; profile shows follower/following counts.
- Create posts (image URL + caption), like/unlike, and comment.
- Feed of your posts + people you follow.
- Post detail with comments/like state.
- User search (username or email) with follow/unfollow actions.

## Project Layout
- `api/` – Express API, Prisma schema/client, routes, auth middleware.
- `web/` – Next.js app (pages), API client wrapper, auth context.
- `docker-compose.yml` – API, web, and Postgres services.
- `Task.md` – Original assignment brief (previous README).

## Run with Docker Compose
1) Create env files:
   - `api/.env` (optional because compose sets defaults):
     - `PORT=4000`
     - `DATABASE_URL=postgresql://postgres:postgres@db:5432/instadb?schema=public`
     - `JWT_SECRET=change_me`
   - `web/.env`:
     - `NEXT_PUBLIC_API_BASE=http://localhost:4000`
2) Build and start: `docker-compose up --build`
   - API: http://localhost:4000 (health at `/health`)
   - Web: http://localhost:3000
   - DB: postgres:17 on 5432 (postgres/postgres, db: instadb)

## Key API Routes (authenticated unless noted)
- `POST /auth/signup`, `POST /auth/login` (public)
- `POST /follows/:userId`, `DELETE /follows/:userId`
- `GET /users/search?q=term`, `GET /users/:id`
- `POST /posts`, `GET /posts/:id`
- `POST /posts/:id/likes`, `DELETE /posts/:id/likes`
- `POST /posts/:id/comments`
- `GET /feed`
