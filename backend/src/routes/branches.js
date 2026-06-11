const express = require('express');
const db = require('../db/database');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/', (req, res) => {
  const branches = db.prepare(`
    SELECT b.*,
      (SELECT COUNT(*) FROM students s WHERE s.branch_id = b.id AND s.active = 1) as student_count,
      (SELECT COUNT(*) FROM users u WHERE u.branch_id = b.id AND u.role = 'instructor') as instructor_count
    FROM branches b
    ORDER BY b.name
  `).all();
  res.json(branches);
});

router.get('/:id', (req, res) => {
  const branch = db.prepare('SELECT * FROM branches WHERE id = ?').get(req.params.id);
  if (!branch) return res.status(404).json({ error: 'Branch not found' });
  res.json(branch);
});

router.post('/', authenticate, requireRole('admin'), (req, res) => {
  const { name, address, city, phone, latitude, longitude } = req.body;
  if (!name) return res.status(400).json({ error: 'Name is required' });
  const info = db.prepare(`
    INSERT INTO branches (name, address, city, phone, latitude, longitude)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(name, address || null, city || null, phone || null, latitude || null, longitude || null);
  res.status(201).json(db.prepare('SELECT * FROM branches WHERE id = ?').get(info.lastInsertRowid));
});

router.put('/:id', authenticate, requireRole('admin'), (req, res) => {
  const fields = ['name','address','city','phone','latitude','longitude'];
  const updates = [];
  const params = [];
  for (const f of fields) {
    if (req.body[f] !== undefined) { updates.push(`${f} = ?`); params.push(req.body[f]); }
  }
  if (updates.length === 0) return res.json({});
  params.push(req.params.id);
  db.prepare(`UPDATE branches SET ${updates.join(', ')} WHERE id = ?`).run(...params);
  res.json(db.prepare('SELECT * FROM branches WHERE id = ?').get(req.params.id));
});

router.delete('/:id', authenticate, requireRole('admin'), (req, res) => {
  db.prepare('DELETE FROM branches WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
