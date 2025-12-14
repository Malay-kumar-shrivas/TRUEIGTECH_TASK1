# Task 1 – Instagram Mini Clone

## Task: Build a Mini Instagram-Style Backend

Create a basic backend system and frontend similar to Instagram with the following features:

## Backend Requirement:

### 1. User Authentication

```
● User signup
● User login
● Password hashing
● Return a token/session for authenticated routes
```
### 2. Follow System

```
● A user should be able to follow another user
● A user should be able to unfollow
● You should maintain proper relationships
```
### 3. Post Creation

```
● Authenticated users can create posts
● A post should have:
○ Image URL (string)
○ Caption (string)
```
### 4. Likes

```
● Users should be able to like a post
● Users should be able to unlike a post
```

### 5. Comments

```
● Users should be able to comment on posts
● Comments should show who commented and what they wrote
```
### 6. Feed

```
● Create an API to fetch a “feed” of posts
● Feed must show posts created by the users whom the logged-in user follows
```
## Frontend Requirements:

You may use **React, Next.js, Angular, or Vue** (React recommended and Nextjs).

### Screens to build:

#### Screen Features

```
● Login & Signup
Store token securely, redirect on login
```
```
● Home Feed
List of posts with image, caption, likes, and comments
```
```
● Create Post
Form to add new post (image URL + caption)
```
```
● Profile Page
User posts, follower/following count, Follow/Unfollow
button
```
```
● Post Detail
Full view, interactive like/comment UI
```

### Frontend Features:

```
● Use Fetch API or Axios for API calls
● Display data dynamically
● Update UI without page refresh (state management)
● Basic clean responsive design
```

## Quickstart (Docker Compose)
1. Copy environment samples:
   - `cp api/.env.example api/.env`
   - `cp .env.web.example web/.env` (adjust `NEXT_PUBLIC_API_BASE` if you change ports)
2. Build and run: `docker-compose up --build`
3. Services:
   - API: http://localhost:4000 (health at `/health`)
   - Web: http://localhost:3000
   - Postgres 17: localhost:5432 (user/password: postgres/postgres, db: instadb)
4. First steps to verify:
   - Signup -> login in the web app
   - Create a post (image URL + caption)
   - Follow another user, like/comment on their post, and confirm feed updates
