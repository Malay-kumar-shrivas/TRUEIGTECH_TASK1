import { useRouter } from 'next/router';
import { useContext, useEffect, useState } from 'react';
import Shell from '../components/Shell';
import { api } from '../lib/api';
import { AuthContext } from '../context/AuthContext';
import Link from 'next/link';

export default function Search() {
  const router = useRouter();
  const { token, hydrated } = useContext(AuthContext);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [performed, setPerformed] = useState(false);
  const [debounceId, setDebounceId] = useState(null);

  const fetchUsers = async (term) => {
    setError('');
    setLoading(true);
    try {
      const data = await api.searchUsers(term || '', token);
      setResults(data.users || []);
      setPerformed(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!hydrated) return;
    if (!token) router.replace('/login');
  }, [hydrated, token]);

  const search = async (e) => {
    e.preventDefault();
    await fetchUsers(query.trim());
  };

  useEffect(() => {
    if (!token || !hydrated) return;
    if (!query.trim()) {
      setResults([]);
      setPerformed(false);
      return;
    }
    if (debounceId) clearTimeout(debounceId);
    const id = setTimeout(() => fetchUsers(query.trim()), 300);
    setDebounceId(id);
    return () => clearTimeout(id);
  }, [query, token, hydrated]);

  const toggleFollow = async (id, isFollowing) => {
    try {
      if (isFollowing) await api.unfollow(id, token);
      else await api.follow(id, token);
      setResults((prev) =>
        prev.map((item) =>
          item.user.id === id
            ? {
                ...item,
                isFollowing: !isFollowing,
                followerCount: item.followerCount + (isFollowing ? -1 : 1),
              }
            : item
        )
      );
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Shell>
      <div className="stack">
        <h2>Find people to follow</h2>
        <form className="row" style={{ gap: 10 }} onSubmit={search}>
          <input
            type="text"
            placeholder="Search by username or email"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ flex: 1 }}
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>
        {error && <div className="badge" style={{ background: '#fee2e2', color: '#b91c1c' }}>{error}</div>}
        {loading && <div className="card">Looking for users...</div>}
        {!loading && performed && results.length === 0 && <div className="card">No users found. Try a different username/email.</div>}
        {!loading && !performed && <div className="card">Type a name to search.</div>}
        {results.map((item) => (
          <div
            key={item.user.id}
            className="card row"
            style={{ justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
            onClick={() => router.push(`/profile/${item.user.id}`)}
          >
            <div className="stack">
              <strong>@{item.user.username}</strong>
              <small className="muted">{item.user.email}</small>
              <div className="row" style={{ gap: 10 }}>
                <span className="pill">Followers: {item.followerCount}</span>
                <span className="pill">Following: {item.followingCount}</span>
                <span className="pill">Posts: {item.postsCount}</span>
              </div>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleFollow(item.user.id, item.isFollowing);
              }}
            >
              {item.isFollowing ? 'Unfollow' : 'Follow'}
            </button>
          </div>
        ))}
      </div>
    </Shell>
  );
}
