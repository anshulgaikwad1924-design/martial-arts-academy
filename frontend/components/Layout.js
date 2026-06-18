import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { Toaster } from 'react-hot-toast';
import { academyConfig } from '../lib/config';
import { getCurrentUser, logout } from '../lib/api';

const NAV = [
  { href: '/dashboard',    icon: '🏠', label: 'Dashboard' },
  { href: '/students',     icon: '🥋', label: 'Students' },
  { href: '/admission',    icon: '📝', label: 'Admission' },
  { href: '/attendance',   icon: '✅', label: 'Attendance' },
  { href: '/fees',         icon: '💰', label: 'Fees' },
  { href: '/schedule',     icon: '📅', label: 'Schedule' },
  { href: '/branches',     icon: '🏢', label: 'Branches', adminOnly: true },
  { href: '/instructors',  icon: '👨‍🏫', label: 'Instructors', adminOnly: true },
  { href: '/notifications',icon: '📲', label: 'Notifications' },
];

export default function Layout({ children, title }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const u = getCurrentUser();
    if (!u && router.pathname !== '/login') router.push('/login');
    setUser(u);
  }, [router]);

  if (router.pathname === '/login') return <>{children}<Toaster position="top-right" /></>;
  if (!user) return <div className="min-h-screen flex items-center justify-center text-gray-500">Loading…</div>;

  const filteredNav = NAV.filter(n => !n.adminOnly || user.role === 'admin');

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-gradient-to-b from-gray-900 to-gray-800 text-white transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 transition-transform duration-200 ease-in-out`}>
        <div className="p-6 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <div className="text-3xl">{academyConfig.logo}</div>
            <div>
              <div className="font-bold text-lg">{academyConfig.shortName}</div>
              <div className="text-xs text-gray-400">{academyConfig.tagline}</div>
            </div>
          </div>
        </div>
        <nav className="p-3 space-y-1">
          {filteredNav.map(n => {
            const active = router.pathname === n.href || (n.href !== '/dashboard' && router.pathname.startsWith(n.href));
            return (
              <Link key={n.href} href={n.href}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition ${active ? 'bg-red-600 text-white' : 'text-gray-300 hover:bg-gray-700'}`}
                onClick={() => setSidebarOpen(false)}>
                <span className="text-lg">{n.icon}</span>
                <span>{n.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-700">
          <div className="text-xs text-gray-400 mb-2">Signed in as</div>
          <div className="font-medium text-sm">{user.name}</div>
          <div className="text-xs text-gray-400 mb-3">{user.role}</div>
          <button onClick={logout} className="w-full bg-red-600 hover:bg-red-700 text-white text-sm py-2 rounded-lg">
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 bg-black/50 z-30" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main */}
      <div className="flex-1 md:ml-64">
        {/* Top bar */}
        <header className="bg-white border-b sticky top-0 z-20 shadow-sm">
          <div className="flex items-center justify-between px-4 md:px-8 py-4">
            <div className="flex items-center gap-3">
              <button className="md:hidden text-2xl" onClick={() => setSidebarOpen(!sidebarOpen)}>☰</button>
              <h1 className="text-xl font-semibold text-gray-800">{title || 'Dashboard'}</h1>
            </div>
            <div className="text-sm text-gray-500">
              {mounted ? new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : ''}
            </div>
          </div>
        </header>

        <main className="p-4 md:p-8">{children}</main>
      </div>

      <Toaster position="top-right" />
    </div>
  );
}
