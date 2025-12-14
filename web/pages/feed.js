import { useRouter } from 'next/router';
import { useContext, useEffect, useState } from 'react';
import PostCard from '../components/PostCard';
import Shell from '../components/Shell';
import { api } from '../lib/api';
import { AuthContext } from '../context/AuthContext';

export default function Feed() {
  const router = useRouter();
  const { token, hydrated } = useContext(AuthContext);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadFeed = async () => {
    if (!token) return;
    setError('');
    setLoading(true);
    try {
      const data = await api.feed(token);
      setPosts(data.posts || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!hydrated) return;
    if (!token) {
      router.replace('/login');
      return;
    }
    loadFeed();
  }, [token, hydrated]);

  const likePost = async (id) => {
    try {
      await api.likePost(id, token);
      await loadFeed();
    } catch (err) {
      setError(err.message);
    }
  };

  const unlikePost = async (id) => {
    try {
      await api.unlikePost(id, token);
      await loadFeed();
    } catch (err) {
      setError(err.message);
    }
  };

  const addComment = async (id, text) => {
    try {
      await api.addComment(id, { text }, token);
      await loadFeed();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Shell>
      <div className="stack">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h2>Home Feed</h2>
          <button onClick={loadFeed} disabled={loading}>Refresh</button>
        </div>
        {error && <div className="badge" style={{ background: '#fee2e2', color: '#b91c1c' }}>{error}</div>}
        {loading ? <div className="card">Loading...</div> : posts.length === 0 ? <div className="card">No posts yet. Follow someone or create one.</div> : null}
        {posts.map((post) => (
          <PostCard key={post.id} post={post} onLike={likePost} onUnlike={unlikePost} onComment={addComment} />
        ))}
      </div>
    </Shell>
  );
}
