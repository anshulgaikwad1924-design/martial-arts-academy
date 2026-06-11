import { useEffect, useState } from 'react';
import api from '../lib/api';
import { DAYS } from '../lib/config';

export default function Schedule() {
  const [data, setData] = useState(null);
  const [branches, setBranches] = useState([]);
  const [branchId, setBranchId] = useState('');

  useEffect(() => { api.get('/branches').then(({ data }) => setBranches(data)); }, []);

  useEffect(() => {
    const params = branchId ? { branch_id: branchId } : {};
    api.get('/schedule', { params }).then(({ data }) => setData(data));
  }, [branchId]);

  const todayIdx = new Date().getDay();

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl shadow p-4 flex gap-3 items-end">
        <div>
          <label className="text-sm font-medium block mb-1">Branch</label>
          <select value={branchId} onChange={(e) => setBranchId(e.target.value)} className="px-3 py-2 border rounded-lg">
            <option value="">All Branches</option>
            {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {data?.days?.map((day, idx) => (
          <div key={idx} className={`bg-white rounded-xl shadow p-4 ${idx === todayIdx ? 'ring-2 ring-red-500' : ''}`}>
            <div className="flex items-center justify-between mb-3 pb-2 border-b">
              <h3 className="font-bold text-gray-800">{DAYS[idx]}</h3>
              {idx === todayIdx && <span className="text-xs bg-red-600 text-white px-2 py-0.5 rounded-full">TODAY</span>}
            </div>
            {day.classes.length === 0 ? (
              <p className="text-xs text-gray-400 italic">No classes</p>
            ) : (
              <div className="space-y-2">
                {day.classes.map(c => (
                  <div key={c.id} className="bg-gradient-to-r from-red-50 to-orange-50 border-l-4 border-red-500 p-2 rounded">
                    <div className="text-xs font-bold text-red-700">{c.start_time}-{c.end_time}</div>
                    <div className="text-sm font-medium">{c.class_name}</div>
                    {c.belt_level && <div className="text-xs text-gray-500">🎖 {c.belt_level}</div>}
                    <div className="text-xs text-gray-500">🏢 {c.branch_name}</div>
                    {c.instructor_name && <div className="text-xs text-gray-500">👨‍🏫 {c.instructor_name}</div>}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

Schedule.pageTitle = 'Weekly Schedule';
