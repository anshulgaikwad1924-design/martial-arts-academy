import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../lib/api';

export default function Instructors() {
  const [instructors, setInstructors] = useState([]);
  const [branches, setBranches] = useState([]);
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({ username: '', password: '', name: '', phone: '', email: '', branch_id: '' });

  const load = () => api.get('/instructors').then(({ data }) => setInstructors(data));
  useEffect(() => { load(); api.get('/branches').then(({ data }) => setBranches(data)); }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      await api.post('/instructors', form);
      toast.success('Instructor added');
      setShow(false);
      setForm({ username: '', password: '', name: '', phone: '', email: '', branch_id: '' });
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={() => setShow(true)} className="bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded-lg">
          + Add Instructor
        </button>
      </div>

      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-xs uppercase text-gray-600">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Username</th>
              <th className="px-4 py-3">Branch</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Students</th>
            </tr>
          </thead>
          <tbody>
            {instructors.map(i => (
              <tr key={i.id} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">👨‍🏫 {i.name}</td>
                <td className="px-4 py-3 font-mono text-xs">{i.username}</td>
                <td className="px-4 py-3 text-gray-600">{i.branch_name || '—'}</td>
                <td className="px-4 py-3 text-gray-600">{i.phone || '—'}</td>
                <td className="px-4 py-3 text-gray-600">{i.email || '—'}</td>
                <td className="px-4 py-3 font-bold">{i.student_count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {show && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" onClick={() => setShow(false)}>
          <form onClick={(e) => e.stopPropagation()} onSubmit={save} className="bg-white rounded-xl p-6 w-full max-w-md space-y-3">
            <h2 className="font-bold text-lg">Add Instructor</h2>
            <input required placeholder="Full Name" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} className="w-full px-3 py-2 border rounded-lg" />
            <input required placeholder="Login Username" value={form.username} onChange={(e) => setForm({...form, username: e.target.value})} className="w-full px-3 py-2 border rounded-lg" />
            <input required type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({...form, password: e.target.value})} className="w-full px-3 py-2 border rounded-lg" />
            <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} className="w-full px-3 py-2 border rounded-lg" />
            <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} className="w-full px-3 py-2 border rounded-lg" />
            <select value={form.branch_id} onChange={(e) => setForm({...form, branch_id: e.target.value})} className="w-full px-3 py-2 border rounded-lg">
              <option value="">Select branch</option>
              {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
            <div className="flex gap-2 pt-2">
              <button type="button" onClick={() => setShow(false)} className="flex-1 py-2 border rounded-lg">Cancel</button>
              <button className="flex-1 py-2 bg-red-600 text-white rounded-lg">Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

Instructors.pageTitle = 'Instructors';
