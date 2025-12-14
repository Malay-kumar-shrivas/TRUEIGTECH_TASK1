import { useRouter } from 'next/router';
import { useContext, useEffect } from 'react';
import Shell from '../components/Shell';
import { AuthContext } from '../context/AuthContext';

export default function Home() {
  const router = useRouter();
  const { token, hydrated } = useContext(AuthContext);

  useEffect(() => {
    if (!hydrated) return;
    router.replace(token ? '/feed' : '/login');
  }, [token, hydrated, router]);

  return (
    <Shell>
      <div className="card">Redirecting...</div>
    </Shell>
  );
}
