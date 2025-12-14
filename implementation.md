# Implementation Plan

Straightforward build for the Instagram-style mini app described in `Readme.md`, with Docker Compose to run everything together.

## Stack & Architecture
- API: Node.js + Express, Prisma as ORM, PostgreSQL as DB.
- Auth: JWT (Bearer), bcrypt for hashing, middleware to guard protected routes.
- Frontend: Next.js (React), fetches API via REST. Client-side state for auth token and feed.
- Services: `api` (Express), `web` (Next.js), `db` (Postgres). Compose handles networking and env wiring.

## Data Model (Prisma)
- `User`: id, email (unique), username (unique), passwordHash, createdAt.
- `Follow`: followerId, followingId (composite unique).
- `Post`: id, authorId, imageUrl, caption, createdAt.
- `Like`: userId, postId (composite unique).
- `Comment`: id, postId, authorId, text, createdAt.

## API Surface (Express)
- `POST /auth/signup` – email, username, password → token.
- `POST /auth/login` – email/username, password → token.
- `POST /follows/:userId` – follow; `DELETE /follows/:userId` – unfollow.
- `POST /posts` – create post (imageUrl, caption).
- `POST /posts/:id/likes` – like; `DELETE /posts/:id/likes` – unlike.
- `POST /posts/:id/comments` – add comment (text).
- `GET /feed` – posts by followed users with author, likes count, comments.
- `GET /users/:id` – profile summary with counts and user’s posts.

## Frontend Screens (Next.js)
- Auth pages: login/signup with token storage (localStorage) + redirect.
- Home feed: list posts with image, caption, like/unlike, comments display/add.
- Create post: simple form.
- Profile: user’s posts, follower/following counts, follow/unfollow.
- Post detail: full view, likes/comments interactions.

## Docker & Compose
- `db`: Postgres image, volume for data, healthcheck.
- `api`: Node 20 alpine, copies API code, installs deps, runs migrations on start, exposes port 4000, depends_on db.
- `web`: Next.js build + runtime image (multi-stage), served via `next start`, port 3000, depends_on api.
- Shared `.env` files: `api` needs DB URL + JWT secret; `web` needs `NEXT_PUBLIC_API_BASE`.

## Build Steps
1) Initialize repo structure: `/api` and `/web`.
2) Backend scaffold: Express app, auth middleware, Prisma schema, migration scripts, request validation, error handling.
3) Implement routes above; shape response payloads to include author + counts.
4) Frontend scaffold: Next.js pages/hooks for auth, feed, create post, profile, post detail; API client wrapper.
5) Add basic styling/layout for readability and responsive behavior.
6) Dockerize each service; write `docker-compose.yml`; add startup scripts to run migrations and seed optional sample users/posts.
7) Document usage: env samples, how to run `docker-compose up`, available scripts, sample requests.

## Testing & Validation (Practical Steps)
- Bring up stack: `docker-compose up --build`; confirm `api` logs show migrations done and `web` reachable on 3000.
- API spot-check (curl/Postman): signup -> token; login -> token; use Bearer token to create post; follow user, ensure `/feed` shows only followed users’ posts; like/unlike toggles counts; add comment and fetch post detail to see comment.
- Profile consistency: hit `/users/:id` to verify follower/following counts match follow/unfollow actions and posts array reflects created posts.
- UI sanity: from web app, run signup/login, create post, like/comment, follow/unfollow, ensure feed updates without full refresh and profile reflects counts.
