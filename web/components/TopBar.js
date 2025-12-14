import Link from 'next/link';
import { useRouter } from 'next/router';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export default function TopBar() {
  const router = useRouter();
  const { token, user, logout, hydrated } = useContext(AuthContext);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <div className="nav">
      <Link className="brand" href="/feed">
        Snapshot
      </Link>
      <div className="links">
        {hydrated && token ? (
          <>
            <Link href="/feed">Feed</Link>
            <Link href="/search">Search</Link>
            <Link href="/create">Create</Link>
            <Link href={`/profile/${user?.id || ''}`}>Profile</Link>
            <button onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link href="/login">Login</Link>
            <Link href="/signup">Signup</Link>
          </>
        )}
      </div>
    </div>
  );
}
