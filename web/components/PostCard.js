import { useState } from 'react';
import Link from 'next/link';

export default function PostCard({ post, onLike, onUnlike, onComment }) {
  const [text, setText] = useState('');
  const toggleLike = () => {
    if (!onLike || !onUnlike) return;
    if (post.likedByUser) onUnlike(post.id);
    else onLike(post.id);
  };

  const handleComment = (e) => {
    e.preventDefault();
    if (!onComment || !text.trim()) return;
    onComment(post.id, text.trim());
    setText('');
  };

  return (
    <div className="card">
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div className="pill">{post.author?.username || 'anon'}</div>
          <h3>{post.caption}</h3>
          <small className="muted">{new Date(post.createdAt).toLocaleString()}</small>
        </div>
        <Link href={`/profile/${post.author?.id || ''}`} className="badge">
          View profile
        </Link>
      </div>
      <div style={{ margin: '12px 0' }}>
        <img className="post-image" src={post.imageUrl} alt={post.caption} />
      </div>
      <div className="actions">
        {onLike && onUnlike && (
          <button onClick={toggleLike}>{post.likedByUser ? 'Unlike' : 'Like'} ({post.likesCount})</button>
        )}
        <Link href={`/posts/${post.id}`} className="badge">
          {post.commentsCount || post.comments?.length || 0} comments
        </Link>
      </div>
      <div style={{ marginTop: 12 }}>
        <strong>Comments</strong>
        <div className="stack" style={{ marginTop: 8 }}>
          {(post.comments || []).map((c) => (
            <div key={c.id} className="card" style={{ padding: 12, marginBottom: 0 }}>
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <span className="pill">{c.author?.username || 'anon'}</span>
                <small className="muted">{new Date(c.createdAt).toLocaleString()}</small>
              </div>
              <div style={{ marginTop: 6 }}>{c.text}</div>
            </div>
          ))}
          {onComment && (
            <form onSubmit={handleComment} className="stack">
              <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Add a comment" />
              <button type="submit">Post comment</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
