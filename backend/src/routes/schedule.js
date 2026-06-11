const express = require('express');
const db = require('../db/database');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

// GET /api/schedule  → full weekly schedule, optionally filtered by branch
router.get('/', (req, res) => {
  const { branch_id } = req.query;
  let query = `
    SELECT sc.*, b.name as branch_name, u.name as instructor_name
    FROM schedule sc
    LEFT JOIN branches b ON sc.branch_id = b.id
    LEFT JOIN users u ON sc.instructor_id = u.id
    WHERE 1=1
  `;
  const params = [];
  if (branch_id) { query += ' AND sc.branch_id = ?'; params.push(branch_id); }
  query += ' ORDER BY sc.day_of_week, sc.start_time';
  const rows = db.prepare(query).all(...params);

  const byDay = {};
  for (let i = 0; i < 7; i++) byDay[i] = { day: DAYS[i], classes: [] };
  rows.forEach(r => byDay[r.day_of_week].classes.push(r));
  res.json({ days: Object.values(byDay) });
});

// GET /api/schedule/today  → today's classes for "Today's Class" highlight
router.get('/today', (req, res) => {
  const { branch_id } = req.query;
  const today = new Date();
  const dayOfWeek = today.getDay();
  const dateStr = today.toISOString().slice(0, 10);

  // Check if today is a holiday
  let holQuery = 'SELECT * FROM holidays WHERE date = ?';
  const holParams = [dateStr];
  if (branch_id) { holQuery += ' AND (branch_id IS NULL OR branch_id = ?)'; holParams.push(branch_id); }
  const holiday = db.prepare(holQuery).get(...holParams);

  if (holiday) {
    return res.json({ isHoliday: true, holidayName: holiday.name, classes: [] });
  }

  let query = `
    SELECT sc.*, b.name as branch_name, u.name as instructor_name
    FROM schedule sc
    LEFT JOIN branches b ON sc.branch_id = b.id
    LEFT JOIN users u ON sc.instructor_id = u.id
    WHERE sc.day_of_week = ?
  `;
  const params = [dayOfWeek];
  if (branch_id) { query += ' AND sc.branch_id = ?'; params.push(branch_id); }
  query += ' ORDER BY sc.start_time';
  const classes = db.prepare(query).all(...params);

  // Tag current/upcoming
  const now = today.toTimeString().slice(0,5);
  const enriched = classes.map(c => ({
    ...c,
    isLive: c.start_time <= now && now <= c.end_time,
    isUpcoming: c.start_time > now,
    isPast: c.end_time < now,
  }));

  res.json({ isHoliday: false, day: DAYS[dayOfWeek], date: dateStr, classes: enriched });
});

// POST /api/schedule
router.post('/', authenticate, requireRole('admin'), (req, res) => {
  const { branch_id, instructor_id, day_of_week, start_time, end_time, class_name, belt_level, max_students } = req.body;
  if (branch_id == null || day_of_week == null || !start_time || !end_time || !class_name) {
    return res.status(400).json({ error: 'branch_id, day_of_week, start_time, end_time, class_name required' });
  }
  const info = db.prepare(`
    INSERT INTO schedule (branch_id, instructor_id, day_of_week, start_time, end_time, class_name, belt_level, max_students)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(branch_id, instructor_id || null, day_of_week, start_time, end_time, class_name, belt_level || null, max_students || 30);
  res.status(201).json(db.prepare('SELECT * FROM schedule WHERE id = ?').get(info.lastInsertRowid));
});

router.delete('/:id', authenticate, requireRole('admin'), (req, res) => {
  db.prepare('DELETE FROM schedule WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// Holiday endpoints
router.get('/holidays', (req, res) => {
  const rows = db.prepare('SELECT * FROM holidays ORDER BY date').all();
  res.json(rows);
});

router.post('/holidays', authenticate, requireRole('admin'), (req, res) => {
  const { date, name, branch_id } = req.body;
  if (!date || !name) return res.status(400).json({ error: 'date and name required' });
  const info = db.prepare('INSERT OR REPLACE INTO holidays (date, name, branch_id) VALUES (?, ?, ?)').run(date, name, branch_id || null);
  res.status(201).json({ id: info.lastInsertRowid, date, name, branch_id });
});

module.exports = router;
