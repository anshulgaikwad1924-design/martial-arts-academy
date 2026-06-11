const express = require('express');
const db = require('../db/database');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// GET /api/dashboard/stats
router.get('/stats', authenticate, (req, res) => {
  const branchFilter = req.user.role === 'instructor' && req.user.branch_id
    ? ` WHERE branch_id = ${req.user.branch_id}`
    : '';

  const today = new Date().toISOString().slice(0, 10);
  const currentMonth = new Date().toLocaleString('en-US', { month: 'long' });
  const currentYear = new Date().getFullYear();

  const totalStudents = db.prepare(`SELECT COUNT(*) as c FROM students${branchFilter}${branchFilter ? ' AND' : ' WHERE'} active = 1`).get().c;
  const totalBranches = db.prepare('SELECT COUNT(*) as c FROM branches').get().c;
  const totalInstructors = db.prepare(`SELECT COUNT(*) as c FROM users WHERE role = 'instructor'`).get().c;

  // Today's attendance
  let attQuery = `SELECT status, COUNT(*) as c FROM attendance a JOIN students s ON s.id = a.student_id WHERE a.date = ?`;
  const attParams = [today];
  if (req.user.role === 'instructor' && req.user.branch_id) {
    attQuery += ' AND s.branch_id = ?';
    attParams.push(req.user.branch_id);
  }
  attQuery += ' GROUP BY status';
  const attRows = db.prepare(attQuery).all(...attParams);
  const attendance = { present: 0, absent: 0, leave: 0 };
  attRows.forEach(r => { attendance[r.status] = r.c; });

  // Fees this month
  let feeQuery = `
    SELECT
      SUM(CASE WHEN f.status = 'paid' THEN f.amount ELSE 0 END) as paid,
      SUM(CASE WHEN f.status != 'paid' THEN f.amount ELSE 0 END) as pending
    FROM fees f
    JOIN students s ON s.id = f.student_id
    WHERE f.month = ? AND f.year = ?
  `;
  const feeParams = [currentMonth, currentYear];
  if (req.user.role === 'instructor' && req.user.branch_id) {
    feeQuery += ' AND s.branch_id = ?';
    feeParams.push(req.user.branch_id);
  }
  const feeRow = db.prepare(feeQuery).get(...feeParams);

  // Belt distribution
  let beltQuery = `SELECT belt, COUNT(*) as count FROM students WHERE active = 1`;
  const beltParams = [];
  if (req.user.role === 'instructor' && req.user.branch_id) {
    beltQuery += ' AND branch_id = ?';
    beltParams.push(req.user.branch_id);
  }
  beltQuery += ' GROUP BY belt';
  const beltDist = db.prepare(beltQuery).all(...beltParams);

  // Recent admissions (last 5)
  let recentQuery = `
    SELECT s.id, s.admission_no, s.name, s.belt, s.joining_date, b.name as branch_name
    FROM students s LEFT JOIN branches b ON b.id = s.branch_id
    WHERE s.active = 1
  `;
  const recentParams = [];
  if (req.user.role === 'instructor' && req.user.branch_id) {
    recentQuery += ' AND s.branch_id = ?';
    recentParams.push(req.user.branch_id);
  }
  recentQuery += ' ORDER BY s.created_at DESC LIMIT 5';
  const recentAdmissions = db.prepare(recentQuery).all(...recentParams);

  res.json({
    totals: {
      students: totalStudents,
      branches: totalBranches,
      instructors: totalInstructors,
    },
    attendance_today: attendance,
    fees_this_month: {
      paid: feeRow?.paid || 0,
      pending: feeRow?.pending || 0,
    },
    belt_distribution: beltDist,
    recent_admissions: recentAdmissions,
  });
});

module.exports = router;
