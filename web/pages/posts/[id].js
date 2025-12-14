import { useRouter } from 'next/router';
import { useContext, useEffect, useState } from 'react';
import PostCard from '../../components/PostCard';
import Shell from '../../components/Shell';
import { api } from '../../lib/api';
import { AuthContext } from '../../context/AuthContext';

export default function PostDetail() {
  const router = useRouter();
  const { id } = router.query;
  const { token, hydrated } = useContext(AuthContext);
  const [post, setPost] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadPost = async () => {
    if (!token || !id) return;
    setError('');
    setLoading(true);
    try {
      const data = await api.getPost(id, token);
      setPost(data.post);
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
    loadPost();
  }, [token, id, hydrated]);

  const likePost = async () => {
    try {
      await api.likePost(id, token);
      await loadPost();
    } catch (err) {
      setError(err.message);
    }
  };

  const unlikePost = async () => {
    try {
      await api.unlikePost(id, token);
      await loadPost();
    } catch (err) {
      setError(err.message);
    }
  };

  const addComment = async (postId, text) => {
    try {
      await api.addComment(postId, { text }, token);
      await loadPost();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Shell>
      <div className="stack">
        {error && <div className="badge" style={{ background: '#fee2e2', color: '#b91c1c' }}>{error}</div>}
        {loading || !post ? (
          <div className="card">Loading post...</div>
        ) : (
          <PostCard post={post} onLike={likePost} onUnlike={unlikePost} onComment={addComment} />
        )}
      </div>
    </Shell>
  );
}
