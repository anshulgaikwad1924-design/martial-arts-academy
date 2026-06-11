import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../lib/api';

export default function Branches() {
  const [branches, setBranches] = useState([]);
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({ name: '', address: '', city: '', phone: '', latitude: '', longitude: '' });

  const load = () => api.get('/branches').then(({ data }) => setBranches(data));
  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      await api.post('/branches', form);
      toast.success('Branch added');
      setShow(false);
      setForm({ name: '', address: '', city: '', phone: '', latitude: '', longitude: '' });
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed');
    }
  };

  const del = async (id) => {
    if (!confirm('Delete this branch?')) return;
    await api.delete(`/branches/${id}`);
    toast.success('Branch deleted');
    load();
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={() => setShow(true)} className="bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded-lg">
          + Add Branch
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {branches.map(b => (
          <div key={b.id} className="bg-white rounded-xl shadow p-5">
            <h3 className="font-bold text-lg text-gray-800">🏢 {b.name}</h3>
            {b.address && <p className="text-sm text-gray-600 mt-2">📍 {b.address}</p>}
            {b.city && <p className="text-sm text-gray-500">{b.city}</p>}
            {b.phone && <p className="text-sm text-gray-600 mt-2">📞 {b.phone}</p>}
            <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t">
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">{b.student_count}</div>
                <div className="text-xs text-gray-500">Students</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{b.instructor_count}</div>
                <div className="text-xs text-gray-500">Instructors</div>
              </div>
            </div>
            {b.latitude && b.longitude && (
              <a target="_blank" rel="noopener" href={`https://www.google.com/maps?q=${b.latitude},${b.longitude}`}
                className="block mt-3 text-center text-sm text-blue-600 hover:underline">📍 View on Map</a>
            )}
            <button onClick={() => del(b.id)} className="w-full mt-3 text-xs text-red-600 hover:underline">Delete branch</button>
          </div>
        ))}
      </div>

      {show && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" onClick={() => setShow(false)}>
          <form onClick={(e) => e.stopPropagation()} onSubmit={save} className="bg-white rounded-xl p-6 w-full max-w-md space-y-3">
            <h2 className="font-bold text-lg">Add New Branch</h2>
            {['name','address','city','phone'].map(f => (
              <input key={f} required={f === 'name'} placeholder={f[0].toUpperCase() + f.slice(1)}
                value={form[f]} onChange={(e) => setForm({ ...form, [f]: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg" />
            ))}
            <div className="grid grid-cols-2 gap-2">
              <input placeholder="Latitude" value={form.latitude} onChange={(e) => setForm({ ...form, latitude: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
              <input placeholder="Longitude" value={form.longitude} onChange={(e) => setForm({ ...form, longitude: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
            </div>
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

Branches.pageTitle = 'Branches';
