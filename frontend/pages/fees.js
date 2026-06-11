import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../lib/api';

export default function Fees() {
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/fees/pending');
      setPending(data);
    } catch (e) {
      toast.error('Failed to load fees');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const pay = async (fee_id) => {
    const method = prompt('Payment method? (Cash / UPI / Card / Bank)', 'Cash');
    if (!method) return;
    try {
      await api.post('/fees/pay', { fee_id, payment_method: method });
      toast.success('Payment recorded');
      load();
    } catch (e) {
      toast.error('Failed');
    }
  };

  const sendReminders = async () => {
    if (!confirm(`Send WhatsApp fee reminders to all ${pending.length} students with pending fees?`)) return;
    try {
      const { data } = await api.post('/notifications/fee-reminder');
      toast.success(`Sent ${data.sent} reminders`);
    } catch (e) {
      toast.error('Failed to send reminders');
    }
  };

  const totalPending = pending.reduce((s, f) => s + f.amount, 0);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-orange-500 to-red-500 text-white p-5 rounded-xl">
          <div className="text-sm opacity-90">Total Pending</div>
          <div className="text-3xl font-bold">₹{totalPending.toLocaleString()}</div>
        </div>
        <div className="bg-gradient-to-br from-purple-500 to-pink-500 text-white p-5 rounded-xl">
          <div className="text-sm opacity-90">Students with Dues</div>
          <div className="text-3xl font-bold">{pending.length}</div>
        </div>
        <div className="bg-gradient-to-br from-green-500 to-teal-500 text-white p-5 rounded-xl flex flex-col justify-between">
          <div className="text-sm opacity-90">Quick Action</div>
          <button onClick={sendReminders} disabled={pending.length === 0}
            className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg mt-2 disabled:opacity-50">
            📲 Send WhatsApp Reminders
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow overflow-hidden">
        <div className="p-4 border-b">
          <h3 className="font-semibold text-gray-800">💰 Pending Fees</h3>
        </div>
        {loading ? (
          <div className="p-12 text-center text-gray-500">Loading…</div>
        ) : pending.length === 0 ? (
          <div className="p-12 text-center text-gray-500">🎉 All fees collected!</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-left text-xs uppercase text-gray-600">
                <tr>
                  <th className="px-4 py-3">Admission #</th>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Branch</th>
                  <th className="px-4 py-3">Period</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {pending.map(f => (
                  <tr key={f.id} className="border-t hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-xs">{f.admission_no}</td>
                    <td className="px-4 py-3 font-medium">{f.student_name}</td>
                    <td className="px-4 py-3 text-gray-600">{f.phone || '—'}</td>
                    <td className="px-4 py-3 text-gray-600">{f.branch_name}</td>
                    <td className="px-4 py-3">{f.month} {f.year}</td>
                    <td className="px-4 py-3 font-bold">₹{f.amount}</td>
                    <td className="px-4 py-3">
                      <span className="bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full text-xs font-medium">
                        {f.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => pay(f.id)} className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-md text-xs">
                        Mark Paid
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

Fees.pageTitle = 'Fee Management';
