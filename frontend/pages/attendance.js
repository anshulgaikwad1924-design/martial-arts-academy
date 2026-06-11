import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../lib/api';

export default function Attendance() {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [branches, setBranches] = useState([]);
  const [branchId, setBranchId] = useState('');
  const [rows, setRows] = useState([]);
  const [statuses, setStatuses] = useState({}); // student_id → 'present'|'absent'|'leave'
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => { api.get('/branches').then(({ data }) => setBranches(data)); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const params = {};
      if (branchId) params.branch_id = branchId;
      const { data } = await api.get(`/attendance/${date}`, { params });
      setRows(data);
      const s = {};
      data.forEach(r => { s[r.student_id] = r.status || ''; });
      setStatuses(s);
    } catch (e) {
      toast.error('Failed to load attendance');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [date, branchId]);

  const setStatus = (sid, status) => setStatuses(prev => ({ ...prev, [sid]: status }));
  const markAllPresent = () => {
    const s = {};
    rows.forEach(r => { s[r.student_id] = 'present'; });
    setStatuses(s);
  };

  const save = async () => {
    const entries = Object.entries(statuses)
      .filter(([_, status]) => status)
      .map(([student_id, status]) => ({ student_id: Number(student_id), status }));
    if (entries.length === 0) return toast.error('Mark at least one student');
    setSaving(true);
    try {
      await api.post('/attendance', { date, entries });
      toast.success(`Saved attendance for ${entries.length} student(s)`);
      load();
    } catch (e) {
      toast.error('Save failed');
    } finally {
      setSaving(false);
    }
  };

  const counts = {
    present: Object.values(statuses).filter(s => s === 'present').length,
    absent: Object.values(statuses).filter(s => s === 'absent').length,
    leave: Object.values(statuses).filter(s => s === 'leave').length,
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl shadow p-4 flex flex-col md:flex-row gap-3 items-end">
        <div>
          <label className="text-sm font-medium text-gray-700 block mb-1">Date</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)}
            className="px-3 py-2 border rounded-lg" />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700 block mb-1">Branch</label>
          <select value={branchId} onChange={(e) => setBranchId(e.target.value)} className="px-3 py-2 border rounded-lg">
            <option value="">All Branches</option>
            {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </div>
        <button onClick={markAllPresent} className="px-4 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 text-sm">
          ✓ Mark all present
        </button>
        <div className="flex-1" />
        <div className="flex gap-2 text-sm">
          <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full">P: {counts.present}</span>
          <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full">A: {counts.absent}</span>
          <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full">L: {counts.leave}</span>
        </div>
        <button onClick={save} disabled={saving} className="bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded-lg font-medium disabled:opacity-50">
          {saving ? 'Saving…' : '💾 Save Attendance'}
        </button>
      </div>

      <div className="bg-white rounded-xl shadow overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-gray-500">Loading…</div>
        ) : rows.length === 0 ? (
          <div className="p-12 text-center text-gray-500">No students for this filter</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-xs uppercase text-gray-600">
              <tr>
                <th className="px-4 py-3">Admission #</th>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Belt</th>
                <th className="px-4 py-3">Branch</th>
                <th className="px-4 py-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(r => (
                <tr key={r.student_id} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-xs">{r.admission_no}</td>
                  <td className="px-4 py-3 font-medium">{r.name}</td>
                  <td className="px-4 py-3"><span className={`belt-badge belt-${r.belt}`}>{r.belt}</span></td>
                  <td className="px-4 py-3 text-gray-600">{r.branch_name || '—'}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1 justify-center">
                      {['present', 'absent', 'leave'].map(s => {
                        const active = statuses[r.student_id] === s;
                        const colors = {
                          present: active ? 'bg-green-600 text-white' : 'bg-green-50 text-green-700 hover:bg-green-100',
                          absent:  active ? 'bg-red-600 text-white' : 'bg-red-50 text-red-700 hover:bg-red-100',
                          leave:   active ? 'bg-yellow-500 text-white' : 'bg-yellow-50 text-yellow-700 hover:bg-yellow-100',
                        };
                        return (
                          <button key={s} onClick={() => setStatus(r.student_id, s)}
                            className={`px-3 py-1 rounded-md text-xs font-medium ${colors[s]}`}>
                            {s === 'present' ? 'P' : s === 'absent' ? 'A' : 'L'}
                          </button>
                        );
                      })}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

Attendance.pageTitle = 'Attendance';
