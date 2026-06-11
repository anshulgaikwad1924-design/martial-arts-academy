const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db/database');
const { signToken, authenticate } = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'username and password required' });
  }
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });

  const ok = bcrypt.compareSync(password, user.password);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

  const token = signToken({
    id: user.id,
    username: user.username,
    name: user.name,
    role: user.role,
    branch_id: user.branch_id,
  });

  res.json({
    token,
    user: {
      id: user.id,
      username: user.username,
      name: user.name,
      role: user.role,
      branch_id: user.branch_id,
      email: user.email,
      phone: user.phone,
    },
  });
});

// GET /api/auth/me
router.get('/me', authenticate, (req, res) => {
  const user = db.prepare('SELECT id, username, name, role, branch_id, email, phone FROM users WHERE id = ?').get(req.user.id);
  res.json({ user });
});

module.exports = router;
