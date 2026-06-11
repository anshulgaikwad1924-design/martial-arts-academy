const express = require('express');
const db = require('../db/database');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

/**
 * WhatsApp/SMS Notification System
 *
 * This route is the integration point for messaging providers.
 * Currently logs notifications to DB. To enable actual sending:
 *
 *   - Twilio WhatsApp: Set TWILIO_* env vars; uncomment sendViaTwilio()
 *   - MSG91 (India SMS): Set MSG91_* env vars; uncomment sendViaMSG91()
 *
 * Endpoints:
 *   POST /api/notifications/whatsapp  → send WhatsApp to one student or many
 *   POST /api/notifications/fee-reminder → bulk fee reminders for pending fees
 *   POST /api/notifications/exam-alert  → bulk exam announcement
 *   GET  /api/notifications/log → recent notifications log
 */

async function sendViaTwilio(to, message) {
  // const twilio = require('twilio')(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  // return twilio.messages.create({
  //   from: `whatsapp:${process.env.TWILIO_WHATSAPP_FROM}`,
  //   to: `whatsapp:${to}`,
  //   body: message,
  // });
  console.log(`[STUB] WhatsApp → ${to}: ${message.slice(0, 80)}…`);
  return { stub: true, to, message };
}

async function sendViaMSG91(to, message) {
  // const axios = require('axios');
  // return axios.post('https://api.msg91.com/api/v5/flow/', {
  //   sender: process.env.MSG91_SENDER_ID,
  //   route: '4',
  //   mobiles: to.replace('+', ''),
  //   message,
  // }, { headers: { authkey: process.env.MSG91_AUTH_KEY }});
  console.log(`[STUB] SMS → ${to}: ${message.slice(0, 80)}…`);
  return { stub: true, to, message };
}

function logNotification(student_id, type, channel, message, status = 'sent') {
  return db.prepare(`
    INSERT INTO notifications (student_id, type, channel, message, status, sent_at)
    VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
  `).run(student_id, type, channel, message, status).lastInsertRowid;
}

// POST /api/notifications/whatsapp  body: { student_id?, phone?, message }
router.post('/whatsapp', authenticate, async (req, res) => {
  const { student_id, phone, message } = req.body;
  if (!message) return res.status(400).json({ error: 'message required' });

  let targetPhone = phone;
  if (student_id && !targetPhone) {
    const s = db.prepare('SELECT phone FROM students WHERE id = ?').get(student_id);
    if (!s) return res.status(404).json({ error: 'student not found' });
    targetPhone = s.phone;
  }
  if (!targetPhone) return res.status(400).json({ error: 'phone required' });

  const result = await sendViaTwilio(targetPhone, message);
  const logId = logNotification(student_id || null, 'manual', 'whatsapp', message);
  res.json({ success: true, log_id: logId, provider_result: result });
});

// POST /api/notifications/fee-reminder  → send to all students with pending fees
router.post('/fee-reminder', authenticate, async (req, res) => {
  const pending = db.prepare(`
    SELECT s.id, s.name, s.phone, f.amount, f.month, f.year
    FROM fees f
    JOIN students s ON s.id = f.student_id
    WHERE f.status != 'paid' AND s.active = 1 AND s.phone IS NOT NULL
  `).all();

  let sent = 0;
  for (const p of pending) {
    const msg = `Hi ${p.name}, this is a friendly reminder that your martial arts fee of ₹${p.amount} for ${p.month} ${p.year} is pending. Kindly pay at your earliest convenience. — Academy`;
    await sendViaTwilio(p.phone, msg);
    logNotification(p.id, 'fee_reminder', 'whatsapp', msg);
    sent++;
  }
  res.json({ success: true, sent });
});

// POST /api/notifications/exam-alert  body: { exam_date, message, branch_id? }
router.post('/exam-alert', authenticate, async (req, res) => {
  const { exam_date, message, branch_id } = req.body;
  if (!exam_date || !message) return res.status(400).json({ error: 'exam_date and message required' });

  let query = 'SELECT id, name, phone FROM students WHERE active = 1 AND phone IS NOT NULL';
  const params = [];
  if (branch_id) { query += ' AND branch_id = ?'; params.push(branch_id); }
  const students = db.prepare(query).all(...params);

  let sent = 0;
  for (const s of students) {
    const finalMsg = `Hi ${s.name}, ${message} Exam date: ${exam_date}. — Academy`;
    await sendViaTwilio(s.phone, finalMsg);
    logNotification(s.id, 'exam_alert', 'whatsapp', finalMsg);
    sent++;
  }
  res.json({ success: true, sent });
});

// GET /api/notifications/log
router.get('/log', authenticate, (req, res) => {
  const rows = db.prepare(`
    SELECT n.*, s.name as student_name
    FROM notifications n
    LEFT JOIN students s ON s.id = n.student_id
    ORDER BY n.created_at DESC
    LIMIT 100
  `).all();
  res.json(rows);
});

module.exports = router;
