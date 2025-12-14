import { useRouter } from 'next/router';
import Link from 'next/link';
import { useContext, useEffect, useState } from 'react';
import Shell from '../components/Shell';
import { api } from '../lib/api';
import { AuthContext } from '../context/AuthContext';

export default function Signup() {
  const router = useRouter();
  const { setAuth, token, hydrated } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (hydrated && token) router.replace('/feed');
  }, [token, hydrated, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.signup({ email, username, password });
      setAuth(res);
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
        <h2>Create account</h2>
        <form onSubmit={handleSubmit} className="stack">
          <div className="stack">
            <label>Email</label>
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
          </div>
          <div className="stack">
            <label>Username</label>
            <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="pick a username" required />
          </div>
          <div className="stack">
            <label>Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          {error && <div className="badge" style={{ background: '#fee2e2', color: '#b91c1c' }}>{error}</div>}
          <button type="submit" disabled={loading}>{loading ? 'Working...' : 'Signup'}</button>
        </form>
        <small>
          Already have an account? <Link href="/login">Login</Link>
        </small>
      </div>
    </Shell>
  );
}
