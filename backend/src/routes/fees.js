const express = require('express');
const db = require('../db/database');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

// GET /api/fees/student/:id
router.get('/student/:id', authenticate, (req, res) => {
  const fees = db.prepare(`
    SELECT * FROM fees WHERE student_id = ? ORDER BY year DESC, id DESC
  `).all(req.params.id);
  const totals = {
    paid: fees.filter(f => f.status === 'paid').reduce((s, f) => s + f.amount, 0),
    pending: fees.filter(f => f.status !== 'paid').reduce((s, f) => s + f.amount, 0),
  };
  res.json({ fees, totals });
});

// GET /api/fees/pending  (with student info, for fee reminders dashboard)
router.get('/pending', authenticate, (req, res) => {
  let query = `
    SELECT f.*, s.name as student_name, s.phone, s.admission_no, b.name as branch_name
    FROM fees f
    JOIN students s ON s.id = f.student_id
    LEFT JOIN branches b ON b.id = s.branch_id
    WHERE f.status != 'paid' AND s.active = 1
  `;
  const params = [];
  if (req.user.role === 'instructor' && req.user.branch_id) {
    query += ' AND s.branch_id = ?';
    params.push(req.user.branch_id);
  }
  query += ' ORDER BY f.year DESC, f.id DESC';
  const rows = db.prepare(query).all(...params);
  res.json(rows);
});

// POST /api/fees  (create fee record)
router.post('/', authenticate, requireRole('admin'), (req, res) => {
  const { student_id, amount, month, year, status } = req.body;
  if (!student_id || !amount || !month || !year) {
    return res.status(400).json({ error: 'student_id, amount, month, year required' });
  }
  const info = db.prepare(`
    INSERT INTO fees (student_id, amount, month, year, status)
    VALUES (?, ?, ?, ?, ?)
  `).run(student_id, Number(amount), month, Number(year), status || 'pending');
  res.status(201).json(db.prepare('SELECT * FROM fees WHERE id = ?').get(info.lastInsertRowid));
});

// POST /api/fees/pay  body: { fee_id, payment_method, notes }
router.post('/pay', authenticate, (req, res) => {
  const { fee_id, payment_method, notes } = req.body;
  if (!fee_id) return res.status(400).json({ error: 'fee_id required' });
  const today = new Date().toISOString().slice(0, 10);
  const info = db.prepare(`
    UPDATE fees SET status='paid', payment_date=?, payment_method=?, notes=? WHERE id = ?
  `).run(today, payment_method || 'Cash', notes || null, fee_id);
  if (info.changes === 0) return res.status(404).json({ error: 'Fee record not found' });
  res.json(db.prepare('SELECT * FROM fees WHERE id = ?').get(fee_id));
});

module.exports = router;
