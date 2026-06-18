import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '../lib/api';
import { academyConfig } from '../lib/config';

function StatCard({ icon, label, value, color = 'red', sub }) {
  const colorMap = {
    red: 'from-red-500 to-red-600',
    blue: 'from-blue-500 to-blue-600',
    green: 'from-green-500 to-green-600',
    orange: 'from-orange-500 to-orange-600',
    purple: 'from-purple-500 to-purple-600',
  };
  return (
    <div className={`bg-gradient-to-br ${colorMap[color]} text-white p-5 rounded-xl shadow-lg`}>
      <div className="flex items-center justify-between">
        <div>
          <div className="text-3xl font-bold">{value}</div>
          <div className="text-sm opacity-90 mt-1">{label}</div>
          {sub && <div className="text-xs opacity-75 mt-2">{sub}</div>}
        </div>
        <div className="text-4xl opacity-50">{icon}</div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [today, setToday] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([api.get('/dashboard/stats'), api.get('/schedule/today')])
      .then(([s, t]) => { setStats(s.data); setToday(t.data); })
      .catch((err) => { setError('Failed to load dashboard data. Please try again.'); console.error(err); });
  }, []);

  if (error) return <div className="text-center text-red-500 py-20">{error}</div>;
  if (!stats || !stats.totals) return <div className="text-center text-gray-500 py-20">Loading…</div>;

  return (
    <div className="space-y-6">
      {/* Today's Classes Highlight */}
      <div className="bg-gradient-to-r from-purple-600 to-red-600 text-white p-6 rounded-2xl shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-sm opacity-90">{today?.day || 'Today'}</div>
            <h2 className="text-2xl font-bold">📅 Today's Classes</h2>
          </div>
          <Link href="/schedule" className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg text-sm">
            View Full Schedule →
          </Link>
        </div>
        {today?.isHoliday ? (
          <div className="bg-white/10 backdrop-blur rounded-lg p-4 text-center">
            <div className="text-3xl mb-2">🎉</div>
            <div className="font-semibold">Holiday: {today.holidayName}</div>
            <div className="text-sm opacity-75">No classes scheduled</div>
          </div>
        ) : today?.classes?.length === 0 ? (
          <div className="text-center py-4 opacity-75">No classes scheduled for today</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {today?.classes?.map(c => (
              <div key={c.id} className={`bg-white/10 backdrop-blur rounded-lg p-4 border ${c.isLive ? 'border-yellow-300 ring-2 ring-yellow-300' : 'border-white/20'}`}>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-bold">{c.start_time} - {c.end_time}</span>
                  {c.isLive && <span className="text-xs bg-yellow-400 text-black px-2 py-0.5 rounded-full font-semibold">🔴 LIVE</span>}
                  {c.isUpcoming && <span className="text-xs bg-green-400 text-black px-2 py-0.5 rounded-full">UPCOMING</span>}
                  {c.isPast && <span className="text-xs bg-gray-400/40 px-2 py-0.5 rounded-full">DONE</span>}
                </div>
                <div className="font-semibold">{c.class_name}</div>
                <div className="text-xs opacity-90 mt-1">🏢 {c.branch_name}</div>
                {c.instructor_name && <div className="text-xs opacity-75">👨‍🏫 {c.instructor_name}</div>}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon="🥋" label="Total Students" value={stats.totals.students} color="red" />
        <StatCard icon="🏢" label="Branches" value={stats.totals.branches} color="blue" />
        <StatCard icon="👨‍🏫" label="Instructors" value={stats.totals.instructors} color="purple" />
        <StatCard icon="✅" label="Present Today" value={stats.attendance_today.present} sub={`${stats.attendance_today.absent} absent`} color="green" />
      </div>

      {/* Fees + Belt distribution */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow p-6">
          <h3 className="font-semibold text-gray-800 mb-4">💰 Fees This Month</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
              <span className="text-gray-700">Collected</span>
              <span className="text-xl font-bold text-green-600">{academyConfig.currency}{stats.fees_this_month.paid.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
              <span className="text-gray-700">Pending</span>
              <span className="text-xl font-bold text-orange-600">{academyConfig.currency}{stats.fees_this_month.pending.toLocaleString()}</span>
            </div>
          </div>
          <Link href="/fees" className="block text-center mt-4 text-sm text-red-600 hover:underline">Manage Fees →</Link>
        </div>

        <div className="bg-white rounded-xl shadow p-6">
          <h3 className="font-semibold text-gray-800 mb-4">🎖️ Belt Distribution</h3>
          <div className="space-y-2">
            {stats.belt_distribution.map(b => (
              <div key={b.belt} className="flex items-center gap-3">
                <span className={`belt-badge belt-${b.belt} w-20 text-center`}>{b.belt}</span>
                <div className="flex-1 bg-gray-100 rounded-full h-2 overflow-hidden">
                  <div className="bg-red-500 h-full" style={{ width: `${(b.count / stats.totals.students) * 100}%` }} />
                </div>
                <span className="text-sm font-medium w-8 text-right">{b.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Admissions */}
      <div className="bg-white rounded-xl shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-800">🆕 Recent Admissions</h3>
          <Link href="/students" className="text-sm text-red-600 hover:underline">View All →</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-gray-500 border-b">
              <tr>
                <th className="pb-2">Admission #</th>
                <th className="pb-2">Name</th>
                <th className="pb-2">Belt</th>
                <th className="pb-2">Branch</th>
                <th className="pb-2">Joined</th>
              </tr>
            </thead>
            <tbody>
              {stats.recent_admissions.map(s => (
                <tr key={s.id} className="border-b last:border-0">
                  <td className="py-3 font-mono text-xs">{s.admission_no}</td>
                  <td className="py-3 font-medium">{s.name}</td>
                  <td className="py-3"><span className={`belt-badge belt-${s.belt}`}>{s.belt}</span></td>
                  <td className="py-3 text-gray-600">{s.branch_name}</td>
                  <td className="py-3 text-gray-500">{s.joining_date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

Dashboard.pageTitle = 'Dashboard';
