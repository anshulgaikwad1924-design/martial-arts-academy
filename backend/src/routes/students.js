const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('../db/database');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

const uploadDir = path.join(__dirname, '..', '..', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `student_${Date.now()}${ext}`);
  },
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

// GET /api/students  (with optional ?branch_id=&search=)
router.get('/', authenticate, (req, res) => {
  const { branch_id, search } = req.query;
  let query = `
    SELECT s.*, b.name as branch_name, u.name as instructor_name
    FROM students s
    LEFT JOIN branches b ON s.branch_id = b.id
    LEFT JOIN users u ON s.instructor_id = u.id
    WHERE 1=1
  `;
  const params = [];
  if (branch_id) { query += ' AND s.branch_id = ?'; params.push(branch_id); }
  if (search) {
    query += ' AND (s.name LIKE ? OR s.admission_no LIKE ? OR s.phone LIKE ?)';
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }
  // Instructor sees only their branch
  if (req.user.role === 'instructor' && req.user.branch_id) {
    query += ' AND s.branch_id = ?';
    params.push(req.user.branch_id);
  }
  query += ' ORDER BY s.created_at DESC';
  const students = db.prepare(query).all(...params);
  res.json(students);
});

// GET /api/students/:id
router.get('/:id', authenticate, (req, res) => {
  const student = db.prepare(`
    SELECT s.*, b.name as branch_name, u.name as instructor_name
    FROM students s
    LEFT JOIN branches b ON s.branch_id = b.id
    LEFT JOIN users u ON s.instructor_id = u.id
    WHERE s.id = ?
  `).get(req.params.id);
  if (!student) return res.status(404).json({ error: 'Student not found' });
  res.json(student);
});

// POST /api/students  (admission form)
router.post('/', authenticate, upload.single('photo'), (req, res) => {
  const {
    name, dob, gender, parent_name, phone, email, address,
    belt, branch_id, instructor_id, monthly_fee,
  } = req.body;

  if (!name) return res.status(400).json({ error: 'Name is required' });

  // Auto-generate admission number
  const last = db.prepare('SELECT admission_no FROM students ORDER BY id DESC LIMIT 1').get();
  let nextNum = 1;
  if (last && last.admission_no && last.admission_no.startsWith('ADM')) {
    nextNum = parseInt(last.admission_no.slice(3)) + 1;
  }
  const admission_no = `ADM${String(nextNum).padStart(3, '0')}`;

  const photo = req.file ? `/uploads/${req.file.filename}` : null;

  const stmt = db.prepare(`
    INSERT INTO students (admission_no, name, dob, gender, parent_name, phone, email, address, photo, belt, branch_id, instructor_id, monthly_fee)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const info = stmt.run(
    admission_no, name, dob || null, gender || null, parent_name || null,
    phone || null, email || null, address || null, photo,
    belt || 'White', branch_id || null, instructor_id || null,
    monthly_fee ? Number(monthly_fee) : 0,
  );
  const created = db.prepare('SELECT * FROM students WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json(created);
});

// PUT /api/students/:id
router.put('/:id', authenticate, upload.single('photo'), (req, res) => {
  const id = req.params.id;
  const existing = db.prepare('SELECT * FROM students WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Student not found' });

  const fields = ['name','dob','gender','parent_name','phone','email','address','belt','branch_id','instructor_id','monthly_fee','active'];
  const updates = [];
  const params = [];
  for (const f of fields) {
    if (req.body[f] !== undefined) {
      updates.push(`${f} = ?`);
      params.push(req.body[f]);
    }
  }
  if (req.file) {
    updates.push('photo = ?');
    params.push(`/uploads/${req.file.filename}`);
  }
  if (updates.length === 0) return res.json(existing);
  params.push(id);
  db.prepare(`UPDATE students SET ${updates.join(', ')} WHERE id = ?`).run(...params);
  const updated = db.prepare('SELECT * FROM students WHERE id = ?').get(id);
  res.json(updated);
});

// DELETE /api/students/:id
router.delete('/:id', authenticate, requireRole('admin'), (req, res) => {
  const info = db.prepare('DELETE FROM students WHERE id = ?').run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Student not found' });
  res.json({ success: true });
});

module.exports = router;
