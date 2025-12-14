import { useRouter } from 'next/router';
import Link from 'next/link';
import { useContext, useEffect, useState } from 'react';
import Shell from '../components/Shell';
import { api } from '../lib/api';
import { AuthContext } from '../context/AuthContext';

export default function Login() {
  const router = useRouter();
  const { setAuth, token, hydrated } = useContext(AuthContext);
  const [identifier, setIdentifier] = useState('');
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
      const payload = identifier.includes('@') ? { email: identifier, password } : { username: identifier, password };
      const res = await api.login(payload);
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
        <h2>Login</h2>
        <form onSubmit={handleSubmit} className="stack">
          <div className="stack">
            <label>Email or Username</label>
            <input value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="you@example.com or username" required />
          </div>
          <div className="stack">
            <label>Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          {error && <div className="badge" style={{ background: '#fee2e2', color: '#b91c1c' }}>{error}</div>}
          <button type="submit" disabled={loading}>{loading ? 'Loading...' : 'Login'}</button>
        </form>
        <small>
          No account? <Link href="/signup">Signup</Link>
        </small>
      </div>
    </Shell>
  );
}
