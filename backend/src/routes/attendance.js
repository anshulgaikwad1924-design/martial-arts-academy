const express = require('express');
const db = require('../db/database');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// GET /api/attendance/:date  → attendance for a date (with student info)
router.get('/:date', authenticate, (req, res) => {
  const { date } = req.params;
  const { branch_id } = req.query;

  let query = `
    SELECT s.id as student_id, s.admission_no, s.name, s.belt, s.branch_id, b.name as branch_name,
           a.id as attendance_id, a.status, a.date
    FROM students s
    LEFT JOIN branches b ON s.branch_id = b.id
    LEFT JOIN attendance a ON a.student_id = s.id AND a.date = ?
    WHERE s.active = 1
  `;
  const params = [date];
  if (branch_id) { query += ' AND s.branch_id = ?'; params.push(branch_id); }
  if (req.user.role === 'instructor' && req.user.branch_id) {
    query += ' AND s.branch_id = ?';
    params.push(req.user.branch_id);
  }
  query += ' ORDER BY s.name';
  const rows = db.prepare(query).all(...params);
  res.json(rows);
});

// POST /api/attendance  body: { date, entries: [{student_id, status}] }
router.post('/', authenticate, (req, res) => {
  const { date, entries } = req.body;
  if (!date || !Array.isArray(entries)) {
    return res.status(400).json({ error: 'date and entries[] required' });
  }
  const upsert = db.prepare(`
    INSERT INTO attendance (student_id, date, status, marked_by)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(student_id, date) DO UPDATE SET status = excluded.status, marked_by = excluded.marked_by
  `);
  const tx = db.transaction((rows) => {
    for (const r of rows) {
      upsert.run(r.student_id, date, r.status, req.user.id);
    }
  });
  tx(entries);
  res.json({ success: true, count: entries.length });
});

// GET /api/attendance/student/:id → history per student
router.get('/student/:id', authenticate, (req, res) => {
  const { from, to } = req.query;
  let query = 'SELECT * FROM attendance WHERE student_id = ?';
  const params = [req.params.id];
  if (from) { query += ' AND date >= ?'; params.push(from); }
  if (to) { query += ' AND date <= ?'; params.push(to); }
  query += ' ORDER BY date DESC';
  const rows = db.prepare(query).all(...params);

  // Statistics
  const total = rows.length;
  const present = rows.filter(r => r.status === 'present').length;
  const percentage = total > 0 ? ((present / total) * 100).toFixed(1) : 0;

  res.json({ rows, stats: { total, present, absent: total - present, percentage } });
});

module.exports = router;
