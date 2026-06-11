import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../lib/api';

export default function Notifications() {
  const [log, setLog] = useState([]);
  const [sending, setSending] = useState(false);
  const [exam, setExam] = useState({ exam_date: '', message: 'Belt examination is coming up. Please be prepared!' });

  const load = () => api.get('/notifications/log').then(({ data }) => setLog(data));
  useEffect(() => { load(); }, []);

  const sendFeeReminders = async () => {
    if (!confirm('Send WhatsApp fee reminders to all students with pending fees?')) return;
    setSending(true);
    try {
      const { data } = await api.post('/notifications/fee-reminder');
      toast.success(`Sent ${data.sent} reminders`);
      load();
    } catch (e) {
      toast.error('Failed');
    } finally {
      setSending(false);
    }
  };

  const sendExamAlert = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const { data } = await api.post('/notifications/exam-alert', exam);
      toast.success(`Sent ${data.sent} alerts`);
      setExam({ exam_date: '', message: '' });
      load();
    } catch (e) {
      toast.error('Failed');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
        <p className="text-sm text-blue-900">
          💡 <strong>Setup required:</strong> Configure <code className="bg-blue-100 px-1 rounded">TWILIO_*</code> or <code className="bg-blue-100 px-1 rounded">MSG91_*</code> env vars in <code className="bg-blue-100 px-1 rounded">backend/.env</code> to enable real WhatsApp/SMS sending. Currently messages are logged only.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow p-6">
          <h3 className="font-bold text-lg mb-2">💰 Fee Reminders</h3>
          <p className="text-sm text-gray-600 mb-4">Send WhatsApp messages to all students with pending fees.</p>
          <button onClick={sendFeeReminders} disabled={sending}
            className="w-full bg-green-600 hover:bg-green-700 text-white py-2.5 rounded-lg font-medium disabled:opacity-50">
            📲 Send Fee Reminders
          </button>
        </div>

        <form onSubmit={sendExamAlert} className="bg-white rounded-xl shadow p-6 space-y-3">
          <h3 className="font-bold text-lg">🥋 Exam Alert</h3>
          <input type="date" required value={exam.exam_date} onChange={(e) => setExam({...exam, exam_date: e.target.value})}
            className="w-full px-3 py-2 border rounded-lg" />
          <textarea required rows={3} value={exam.message} onChange={(e) => setExam({...exam, message: e.target.value})}
            placeholder="Message…" className="w-full px-3 py-2 border rounded-lg" />
          <button disabled={sending} className="w-full bg-red-600 hover:bg-red-700 text-white py-2.5 rounded-lg font-medium disabled:opacity-50">
            🚨 Send Exam Alert
          </button>
        </form>
      </div>

      <div className="bg-white rounded-xl shadow overflow-hidden">
        <div className="p-4 border-b flex items-center justify-between">
          <h3 className="font-semibold">📋 Notification Log</h3>
          <button onClick={load} className="text-sm text-blue-600 hover:underline">↻ Refresh</button>
        </div>
        {log.length === 0 ? (
          <div className="p-12 text-center text-gray-500">No notifications sent yet</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-left text-xs uppercase text-gray-600">
                <tr>
                  <th className="px-4 py-3">When</th>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Channel</th>
                  <th className="px-4 py-3">Message</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {log.map(n => (
                  <tr key={n.id} className="border-t">
                    <td className="px-4 py-3 text-xs text-gray-500">{new Date(n.created_at).toLocaleString()}</td>
                    <td className="px-4 py-3">{n.student_name || '—'}</td>
                    <td className="px-4 py-3"><span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-xs">{n.type}</span></td>
                    <td className="px-4 py-3">📲 {n.channel}</td>
                    <td className="px-4 py-3 text-gray-600 max-w-md truncate" title={n.message}>{n.message}</td>
                    <td className="px-4 py-3"><span className="bg-green-100 text-green-700 px-2 py-0.5 rounded text-xs">{n.status}</span></td>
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

Notifications.pageTitle = 'Notifications';
