const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db/database');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, (req, res) => {
  const instructors = db.prepare(`
    SELECT u.id, u.username, u.name, u.email, u.phone, u.branch_id, b.name as branch_name,
      (SELECT COUNT(*) FROM students s WHERE s.instructor_id = u.id) as student_count
    FROM users u
    LEFT JOIN branches b ON u.branch_id = b.id
    WHERE u.role = 'instructor'
    ORDER BY u.name
  `).all();
  res.json(instructors);
});

router.post('/', authenticate, requireRole('admin'), (req, res) => {
  const { username, password, name, branch_id, phone, email } = req.body;
  if (!username || !password || !name) {
    return res.status(400).json({ error: 'username, password, name required' });
  }
  const exists = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
  if (exists) return res.status(409).json({ error: 'Username already taken' });

  const hash = bcrypt.hashSync(password, 10);
  const info = db.prepare(`
    INSERT INTO users (username, password, name, role, branch_id, phone, email)
    VALUES (?, ?, ?, 'instructor', ?, ?, ?)
  `).run(username, hash, name, branch_id || null, phone || null, email || null);
  const created = db.prepare('SELECT id, username, name, role, branch_id, phone, email FROM users WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json(created);
});

router.put('/:id', authenticate, requireRole('admin'), (req, res) => {
  const fields = ['name','branch_id','phone','email'];
  const updates = [];
  const params = [];
  for (const f of fields) {
    if (req.body[f] !== undefined) { updates.push(`${f} = ?`); params.push(req.body[f]); }
  }
  if (req.body.password) {
    updates.push('password = ?');
    params.push(bcrypt.hashSync(req.body.password, 10));
  }
  if (updates.length === 0) return res.json({});
  params.push(req.params.id);
  db.prepare(`UPDATE users SET ${updates.join(', ')} WHERE id = ? AND role = 'instructor'`).run(...params);
  const updated = db.prepare('SELECT id, username, name, role, branch_id, phone, email FROM users WHERE id = ?').get(req.params.id);
  res.json(updated);
});

router.delete('/:id', authenticate, requireRole('admin'), (req, res) => {
  db.prepare(`DELETE FROM users WHERE id = ? AND role = 'instructor'`).run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
