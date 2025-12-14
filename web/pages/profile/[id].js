import { useRouter } from 'next/router';
import { useContext, useEffect, useState } from 'react';
import Shell from '../../components/Shell';
import { api } from '../../lib/api';
import { AuthContext } from '../../context/AuthContext';

export default function Profile() {
  const router = useRouter();
  const { id } = router.query;
  const { token, user, hydrated } = useContext(AuthContext);
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadProfile = async () => {
    if (!token || !id) return;
    setError('');
    setLoading(true);
    try {
      const data = await api.getProfile(id, token);
      setProfile(data);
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
    loadProfile();
  }, [token, id, hydrated]);

  const followToggle = async () => {
    try {
      if (profile.isFollowing) await api.unfollow(id, token);
      else await api.follow(id, token);
      await loadProfile();
    } catch (err) {
      setError(err.message);
    }
  };

  const isOwn = user?.id === Number(id);

  return (
    <Shell>
      <div className="stack">
        {error && <div className="badge" style={{ background: '#fee2e2', color: '#b91c1c' }}>{error}</div>}
        {loading || !profile ? (
          <div className="card">Loading profile...</div>
        ) : (
          <>
            <div className="card row" style={{ justifyContent: 'space-between' }}>
              <div className="stack">
                <h2>@{profile.user.username}</h2>
                <small className="muted">{profile.user.email}</small>
                <div className="row" style={{ gap: 12 }}>
                  <div className="pill">Followers: {profile.followerCount}</div>
                  <div className="pill">Following: {profile.followingCount}</div>
                  <div className="pill">Posts: {profile.posts.length}</div>
                </div>
              </div>
              {!isOwn && (
                <button onClick={followToggle}>{profile.isFollowing ? 'Unfollow' : 'Follow'}</button>
              )}
            </div>
            <div className="stack">
              {profile.posts.map((post) => (
                <div key={post.id} className="card">
                  <div className="row" style={{ justifyContent: 'space-between' }}>
                    <h3>{post.caption}</h3>
                    <div className="row" style={{ gap: 10 }}>
                      <div className="pill">Likes {post.likesCount}</div>
                      <div className="pill">Comments {post.commentsCount}</div>
                    </div>
                  </div>
                  <div style={{ margin: '10px 0' }}>
                    <img className="post-image" src={post.imageUrl} alt={post.caption} />
                  </div>
                  <button onClick={() => router.push(`/posts/${post.id}`)}>Open post</button>
                </div>
              ))}
              {profile.posts.length === 0 && <div className="card">No posts yet.</div>}
            </div>
          </>
        )}
      </div>
    </Shell>
  );
}
