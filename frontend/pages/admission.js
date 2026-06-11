import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import toast from 'react-hot-toast';
import api from '../lib/api';
import { BELTS } from '../lib/config';

export default function Admission() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: '', dob: '', gender: 'Male', parent_name: '', phone: '', email: '',
    address: '', belt: 'White', branch_id: '', instructor_id: '', monthly_fee: 1500,
  });
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [branches, setBranches] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/branches').then(({ data }) => setBranches(data));
    api.get('/instructors').then(({ data }) => setInstructors(data));
  }, []);

  const handlePhoto = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setPhoto(f);
    setPhotoPreview(URL.createObjectURL(f));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => v && fd.append(k, v));
      if (photo) fd.append('photo', photo);
      const { data } = await api.post('/students', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success(`Admission successful! Admission #: ${data.admission_no}`);
      router.push('/students');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Admission failed');
    } finally {
      setLoading(false);
    }
  };

  const Field = ({ label, children, required }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
    </div>
  );

  const input = "w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent";

  return (
    <div className="max-w-4xl mx-auto">
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow p-6 md:p-8 space-y-6">
        <div className="border-b pb-4">
          <h2 className="text-xl font-bold text-gray-800">📝 New Student Admission</h2>
          <p className="text-sm text-gray-500 mt-1">Fill in the student details below. Admission number will be auto-generated.</p>
        </div>

        {/* Photo */}
        <div className="flex items-center gap-6">
          <div className="w-32 h-32 rounded-full border-4 border-red-100 overflow-hidden bg-gray-100 flex items-center justify-center">
            {photoPreview ? (
              <img src={photoPreview} alt="" className="w-full h-full object-cover" />
            ) : (
              <span className="text-5xl text-gray-300">📷</span>
            )}
          </div>
          <div>
            <label className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg cursor-pointer inline-block">
              Upload Photo
              <input type="file" accept="image/*" onChange={handlePhoto} className="hidden" />
            </label>
            <p className="text-xs text-gray-500 mt-2">JPG, PNG · max 5MB</p>
          </div>
        </div>

        {/* Personal Info */}
        <div>
          <h3 className="font-semibold text-gray-700 mb-3">👤 Personal Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Full Name" required>
              <input className={input} required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </Field>
            <Field label="Date of Birth">
              <input type="date" className={input} value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} />
            </Field>
            <Field label="Gender">
              <select className={input} value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                <option>Male</option><option>Female</option><option>Other</option>
              </select>
            </Field>
            <Field label="Parent/Guardian Name">
              <input className={input} value={form.parent_name} onChange={(e) => setForm({ ...form, parent_name: e.target.value })} />
            </Field>
            <Field label="Phone (WhatsApp)">
              <input type="tel" className={input} placeholder="+91 98765 43210" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </Field>
            <Field label="Email">
              <input type="email" className={input} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </Field>
            <div className="md:col-span-2">
              <Field label="Address">
                <textarea className={input} rows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
              </Field>
            </div>
          </div>
        </div>

        {/* Academy Info */}
        <div>
          <h3 className="font-semibold text-gray-700 mb-3">🥋 Academy Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Branch">
              <select className={input} value={form.branch_id} onChange={(e) => setForm({ ...form, branch_id: e.target.value })}>
                <option value="">Select branch</option>
                {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </Field>
            <Field label="Assigned Instructor">
              <select className={input} value={form.instructor_id} onChange={(e) => setForm({ ...form, instructor_id: e.target.value })}>
                <option value="">Select instructor</option>
                {instructors
                  .filter(i => !form.branch_id || String(i.branch_id) === String(form.branch_id))
                  .map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
              </select>
            </Field>
            <Field label="Current Belt">
              <select className={input} value={form.belt} onChange={(e) => setForm({ ...form, belt: e.target.value })}>
                {BELTS.map(b => <option key={b}>{b}</option>)}
              </select>
            </Field>
            <Field label="Monthly Fee (₹)">
              <input type="number" className={input} value={form.monthly_fee} onChange={(e) => setForm({ ...form, monthly_fee: e.target.value })} />
            </Field>
          </div>
        </div>

        <div className="flex gap-3 pt-4 border-t">
          <button type="button" onClick={() => router.back()} className="px-6 py-2.5 border rounded-lg hover:bg-gray-50">
            Cancel
          </button>
          <button type="submit" disabled={loading} className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2.5 rounded-lg font-medium disabled:opacity-50">
            {loading ? 'Submitting…' : '✓ Submit Admission'}
          </button>
        </div>
      </form>
    </div>
  );
}

Admission.pageTitle = 'New Admission';
