import { useRouter } from 'next/router';
import { useContext, useEffect, useState } from 'react';
import Shell from '../components/Shell';
import { api } from '../lib/api';
import { AuthContext } from '../context/AuthContext';

export default function Create() {
  const router = useRouter();
  const { token, hydrated } = useContext(AuthContext);
  const [imageUrl, setImageUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!hydrated) return;
    if (!token) router.replace('/login');
  }, [token, hydrated, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.createPost({ imageUrl, caption }, token);
      router.push('/feed');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Shell>
      <div className="card form-card stack">
        <h2>Create Post</h2>
        <form onSubmit={handleSubmit} className="stack">
          <div className="stack">
            <label>Image URL</label>
            <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://..." required />
          </div>
          <div className="stack">
            <label>Caption</label>
            <textarea value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Say something" rows={3} required />
          </div>
          {error && <div className="badge" style={{ background: '#fee2e2', color: '#b91c1c' }}>{error}</div>}
          <button type="submit" disabled={loading}>{loading ? 'Saving...' : 'Publish'}</button>
        </form>
      </div>
    </Shell>
  );
}
