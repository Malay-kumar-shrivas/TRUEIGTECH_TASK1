require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const app = express();
const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';

app.use(cors());
app.use(express.json());

const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const generateToken = (user) =>
  jwt.sign({ userId: user.id, username: user.username }, JWT_SECRET, { expiresIn: '7d' });

const authRequired = (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const [, token] = authHeader.split(' ');
  if (!token) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = { id: payload.userId, username: payload.username };
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

const sanitizeUser = (user) => ({ id: user.id, email: user.email, username: user.username, createdAt: user.createdAt });

const findUserByIdentifier = async (identifier) => {
  const numericId = Number(identifier);
  if (!Number.isNaN(numericId)) {
    const user = await prisma.user.findUnique({ where: { id: numericId } });
    if (user) return user;
  }

  if (typeof identifier === 'string' && identifier.trim()) {
    const user = await prisma.user.findFirst({
      where: { username: { equals: identifier.trim(), mode: 'insensitive' } },
    });
    if (user) return user;
  }

  return null;
};

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.post(
  '/auth/signup',
  asyncHandler(async (req, res) => {
    const { email, username, password } = req.body || {};
    if (!email || !username || !password) return res.status(400).json({ error: 'Email, username, and password are required.' });

    const passwordHash = await bcrypt.hash(password, 10);
    try {
      const user = await prisma.user.create({ data: { email, username, passwordHash } });
      const token = generateToken(user);
      return res.status(201).json({ token, user: sanitizeUser(user) });
    } catch (err) {
      if (err.code === 'P2002') {
        return res.status(409).json({ error: 'Email or username already in use.' });
      }
      throw err;
    }
  })
);

app.post(
  '/auth/login',
  asyncHandler(async (req, res) => {
    const { email, username, password } = req.body || {};
    if ((!email && !username) || !password) return res.status(400).json({ error: 'Email or username and password are required.' });

    const user = await prisma.user.findFirst({ where: email ? { email } : { username } });
    if (!user) return res.status(401).json({ error: 'Invalid credentials.' });

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials.' });

    const token = generateToken(user);
    return res.json({ token, user: sanitizeUser(user) });
  })
);

app.post(
  '/follows/:userId',
  authRequired,
  asyncHandler(async (req, res) => {
    const target = await findUserByIdentifier(req.params.userId);
    if (!target) return res.status(404).json({ error: 'User not found.' });
    if (target.id === req.user.id) return res.status(400).json({ error: 'You cannot follow yourself.' });

    try {
      const follow = await prisma.follow.create({ data: { followerId: req.user.id, followingId: target.id } });
      return res.status(201).json({ follow });
    } catch (err) {
      if (err.code === 'P2002') return res.status(200).json({ message: 'Already following.' });
      throw err;
    }
  })
);

app.delete(
  '/follows/:userId',
  authRequired,
  asyncHandler(async (req, res) => {
    const target = await findUserByIdentifier(req.params.userId);
    if (!target) return res.status(404).json({ error: 'User not found.' });

    await prisma.follow.deleteMany({ where: { followerId: req.user.id, followingId: target.id } });
    return res.json({ message: 'Unfollowed if existed.' });
  })
);

app.post(
  '/posts',
  authRequired,
  asyncHandler(async (req, res) => {
    const { imageUrl, caption } = req.body || {};
    if (!imageUrl || !caption) return res.status(400).json({ error: 'imageUrl and caption are required.' });

    const post = await prisma.post.create({ data: { imageUrl, caption, authorId: req.user.id } });
    return res.status(201).json({ post });
  })
);

app.get(
  '/posts/:id',
  authRequired,
  asyncHandler(async (req, res) => {
    const postId = Number(req.params.id);
    if (Number.isNaN(postId)) return res.status(400).json({ error: 'Invalid post id.' });

    const post = await prisma.post.findUnique({
      where: { id: postId },
      include: {
        author: { select: { id: true, username: true } },
        comments: { orderBy: { createdAt: 'asc' }, include: { author: { select: { id: true, username: true } } } },
        _count: { select: { likes: true, comments: true } },
      },
    });
    if (!post) return res.status(404).json({ error: 'Post not found.' });

    const liked = await prisma.like.findFirst({ where: { userId: req.user.id, postId } });
    return res.json({
      post: {
        id: post.id,
        imageUrl: post.imageUrl,
        caption: post.caption,
        createdAt: post.createdAt,
        author: post.author,
        likesCount: post._count.likes,
        commentsCount: post._count.comments,
        likedByUser: Boolean(liked),
        comments: post.comments.map((c) => ({ id: c.id, text: c.text, author: c.author, createdAt: c.createdAt })),
      },
    });
  })
);

app.post(
  '/posts/:id/likes',
  authRequired,
  asyncHandler(async (req, res) => {
    const postId = Number(req.params.id);
    if (Number.isNaN(postId)) return res.status(400).json({ error: 'Invalid post id.' });

    try {
      const like = await prisma.like.create({ data: { userId: req.user.id, postId } });
      return res.status(201).json({ like });
    } catch (err) {
      if (err.code === 'P2002') return res.status(200).json({ message: 'Already liked.' });
      if (err.code === 'P2003') return res.status(404).json({ error: 'Post not found.' });
      throw err;
    }
  })
);

app.delete(
  '/posts/:id/likes',
  authRequired,
  asyncHandler(async (req, res) => {
    const postId = Number(req.params.id);
    if (Number.isNaN(postId)) return res.status(400).json({ error: 'Invalid post id.' });

    await prisma.like.deleteMany({ where: { userId: req.user.id, postId } });
    return res.json({ message: 'Unliked if existed.' });
  })
);

app.post(
  '/posts/:id/comments',
  authRequired,
  asyncHandler(async (req, res) => {
    const postId = Number(req.params.id);
    const { text } = req.body || {};
    if (Number.isNaN(postId)) return res.status(400).json({ error: 'Invalid post id.' });
    if (!text) return res.status(400).json({ error: 'Text is required.' });

    try {
      const comment = await prisma.comment.create({ data: { text, postId, authorId: req.user.id }, include: { author: { select: { id: true, username: true } } } });
      return res.status(201).json({ comment });
    } catch (err) {
      if (err.code === 'P2003') return res.status(404).json({ error: 'Post not found.' });
      throw err;
    }
  })
);

app.get(
  '/feed',
  authRequired,
  asyncHandler(async (req, res) => {
    const following = await prisma.follow.findMany({ where: { followerId: req.user.id }, select: { followingId: true } });
    const authorIds = [...new Set([...following.map((f) => f.followingId), req.user.id])];
    if (!authorIds.length) return res.json({ posts: [] });

    const posts = await prisma.post.findMany({
      where: { authorId: { in: authorIds } },
      orderBy: { createdAt: 'desc' },
      include: {
        author: { select: { id: true, username: true } },
        comments: { orderBy: { createdAt: 'asc' }, include: { author: { select: { id: true, username: true } } } },
        _count: { select: { likes: true, comments: true } },
      },
    });

    const liked = await prisma.like.findMany({ where: { userId: req.user.id, postId: { in: posts.map((p) => p.id) } }, select: { postId: true } });
    const likedSet = new Set(liked.map((l) => l.postId));

    const payload = posts.map((p) => ({
      id: p.id,
      imageUrl: p.imageUrl,
      caption: p.caption,
      createdAt: p.createdAt,
      author: p.author,
      likesCount: p._count.likes,
      commentsCount: p._count.comments,
      likedByUser: likedSet.has(p.id),
      comments: p.comments.map((c) => ({ id: c.id, text: c.text, author: c.author, createdAt: c.createdAt })),
    }));

    return res.json({ posts: payload });
  })
);

app.get(
  '/users/search',
  authRequired,
  asyncHandler(async (req, res) => {
    const query = (req.query.q || req.query.query || '').trim();
    if (!query) return res.json({ users: [] });
    const numericQuery = Number(query);
    const numericFilter = Number.isNaN(numericQuery) ? null : numericQuery;

    const users = await prisma.user.findMany({
      where: {
        id: { not: req.user.id },
        OR: [
          { username: { contains: query, mode: 'insensitive' } },
          { email: { contains: query, mode: 'insensitive' } },
          ...(numericFilter ? [{ id: numericFilter }] : []),
        ],
      },
      orderBy: { createdAt: 'desc' },
      take: 25,
      select: {
        id: true,
        email: true,
        username: true,
        createdAt: true,
        _count: { select: { followers: true, following: true, posts: true } },
      },
    });

    const following = await prisma.follow.findMany({
      where: { followerId: req.user.id, followingId: { in: users.map((u) => u.id) } },
      select: { followingId: true },
    });
    const followingSet = new Set(following.map((f) => f.followingId));

    const results = users.map((u) => ({
      user: sanitizeUser(u),
      isFollowing: followingSet.has(u.id),
      followerCount: u._count.followers,
      followingCount: u._count.following,
      postsCount: u._count.posts,
    }));

    return res.json({ users: results });
  })
);

app.get(
  '/users/:id',
  authRequired,
  asyncHandler(async (req, res) => {
    const user = await findUserByIdentifier(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found.' });

    const [followerCount, followingCount, posts, isFollowing] = await Promise.all([
      prisma.follow.count({ where: { followingId: user.id } }),
      prisma.follow.count({ where: { followerId: user.id } }),
      prisma.post.findMany({
        where: { authorId: user.id },
        orderBy: { createdAt: 'desc' },
        include: { _count: { select: { likes: true, comments: true } } },
      }),
      prisma.follow.findFirst({ where: { followerId: req.user.id, followingId: user.id } }),
    ]);

    return res.json({
      user: sanitizeUser(user),
      followerCount,
      followingCount,
      isFollowing: Boolean(isFollowing),
      posts: posts.map((p) => ({
        id: p.id,
        imageUrl: p.imageUrl,
        caption: p.caption,
        createdAt: p.createdAt,
        likesCount: p._count.likes,
        commentsCount: p._count.comments,
      })),
    });
  })
);

app.use((err, req, res, next) => {
  console.error(err);
  return res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`API running on port ${PORT}`);
});
