import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { getCurrentUser } from '../lib/api';

export default function Home() {
  const router = useRouter();
  useEffect(() => {
    const u = getCurrentUser();
    router.replace(u ? '/dashboard' : '/login');
  }, [router]);
  return <div className="p-8">Redirecting…</div>;
}
