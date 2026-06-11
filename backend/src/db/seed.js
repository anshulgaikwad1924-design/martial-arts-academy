const bcrypt = require('bcryptjs');
const db = require('./database');

console.log('🌱 Seeding database with sample data...');

// Wipe in dev only
const clear = process.argv.includes('--reset');
if (clear) {
  db.exec(`
    DELETE FROM notifications;
    DELETE FROM holidays;
    DELETE FROM schedule;
    DELETE FROM fees;
    DELETE FROM attendance;
    DELETE FROM students;
    DELETE FROM users;
    DELETE FROM branches;
  `);
  console.log('🗑️  Cleared existing data');
}

// Check if already seeded
const userCount = db.prepare('SELECT COUNT(*) as c FROM users').get().c;
if (userCount > 0 && !clear) {
  console.log('ℹ️  Database already has data. Use --reset to wipe and reseed.');
  process.exit(0);
}

// Branches
const branchInsert = db.prepare(`
  INSERT INTO branches (name, address, city, phone, latitude, longitude)
  VALUES (?, ?, ?, ?, ?, ?)
`);
const b1 = branchInsert.run('Main Branch', '123 MG Road', 'Bangalore', '+91 9876543210', 12.9716, 77.5946).lastInsertRowid;
const b2 = branchInsert.run('North Branch', '45 Park Street', 'Bangalore', '+91 9876543211', 13.0827, 77.5877).lastInsertRowid;

// Users
const userInsert = db.prepare(`
  INSERT INTO users (username, password, name, role, branch_id, phone, email)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);
const studentPass = bcrypt.hashSync('admin123', 10);
const instPass = bcrypt.hashSync('inst123', 10);

// --- 30 Student accounts ---
const studentNames = [
  'Aarav Patel', 'Ravi Verma', 'Sanjay Gupta', 'Amit Sharma', 'Vikram Singh',
  'Deepak Joshi', 'Manoj Tiwari', 'Sunil Yadav', 'Rajendra Mishra', 'Anil Pandey',
  'Kiran Desai', 'Nitin Kulkarni', 'Pankaj Mehta', 'Rahul Nair', 'Suresh Iyer',
  'Ashok Reddy', 'Brijesh Patel', 'Chandan Kumar', 'Dinesh Rao', 'Ganesh Pillai',
  'Harish Menon', 'Jagdish Saxena', 'Kamal Bhat', 'Lalit Jain', 'Mohan Das',
  'Naresh Hegde', 'Om Prakash', 'Prasad Gowda', 'Ramesh Shetty', 'Tarun Kapoor'
];
for (let i = 1; i <= 30; i++) {
  const username = `student${i}`;
  const phone = `+91 99999${String(i).padStart(5, '0')}`;
  const email = `student${i}@academy.com`;
  userInsert.run(username, studentPass, studentNames[i - 1], 'admin', null, phone, email);
}

// --- 15 Instructor accounts ---
const instructorNames = [
  'Sensei Rajesh Kumar', 'Sensei Priya Sharma', 'Sensei Arjun Nair', 'Sensei Kavitha Rao',
  'Sensei Vijay Malhotra', 'Sensei Meena Iyer', 'Sensei Suraj Patil', 'Sensei Divya Menon',
  'Sensei Rohit Chauhan', 'Sensei Anjali Deshmukh', 'Sensei Akash Joshi', 'Sensei Sneha Kulkarni',
  'Sensei Naveen Reddy', 'Sensei Pooja Hegde', 'Sensei Siddharth Bhat'
];
const instructorIds = [];
for (let i = 1; i <= 15; i++) {
  const branchId = i % 2 === 1 ? b1 : b2;  // alternate branches
  const phone = `+91 88888${String(i).padStart(5, '0')}`;
  const email = `instructor${i}@academy.com`;
  const id = userInsert.run(`instructor${i}`, instPass, instructorNames[i - 1], 'instructor', branchId, phone, email).lastInsertRowid;
  instructorIds.push(id);
}
const inst1 = instructorIds[0];
const inst2 = instructorIds[1];

// Students (sample)
const studentInsert = db.prepare(`
  INSERT INTO students (admission_no, name, dob, gender, parent_name, phone, email, address, belt, branch_id, instructor_id, monthly_fee)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);
const sampleStudents = [
  ['ADM001', 'Aarav Patel', '2012-05-15', 'Male', 'Rakesh Patel', '+91 9876501001', 'rakesh@email.com', '12 Brigade Road, Bangalore', 'Yellow', b1, inst1, 1500],
  ['ADM002', 'Diya Singh', '2014-08-22', 'Female', 'Sunita Singh', '+91 9876501002', 'sunita@email.com', '34 Indira Nagar, Bangalore', 'White', b1, inst1, 1500],
  ['ADM003', 'Arjun Reddy', '2010-03-10', 'Male', 'Suresh Reddy', '+91 9876501003', null, '56 Koramangala, Bangalore', 'Green', b1, inst1, 1800],
  ['ADM004', 'Ananya Iyer', '2013-11-30', 'Female', 'Lakshmi Iyer', '+91 9876501004', 'lakshmi@email.com', '78 HSR Layout, Bangalore', 'Orange', b2, inst2, 1500],
  ['ADM005', 'Vihaan Kumar', '2011-07-18', 'Male', 'Manoj Kumar', '+91 9876501005', null, '90 Whitefield, Bangalore', 'Blue', b2, inst2, 1800],
];
const studentIds = sampleStudents.map(s => studentInsert.run(...s).lastInsertRowid);

// Class Schedule - Monday(1) to Saturday(6)
const schedInsert = db.prepare(`
  INSERT INTO schedule (branch_id, instructor_id, day_of_week, start_time, end_time, class_name, belt_level)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);
// Branch 1 schedule
for (let day = 1; day <= 6; day++) {
  schedInsert.run(b1, inst1, day, '06:00', '07:30', 'Morning Karate - Beginners', 'White-Yellow');
  schedInsert.run(b1, inst1, day, '17:00', '18:30', 'Evening Karate - Intermediate', 'Green-Blue');
  schedInsert.run(b1, inst1, day, '18:30', '20:00', 'Advanced Karate', 'Brown-Black');
}
// Branch 2 schedule (Mon, Wed, Fri, Sat)
for (const day of [1, 3, 5, 6]) {
  schedInsert.run(b2, inst2, day, '07:00', '08:30', 'Taekwondo - Kids', 'White-Orange');
  schedInsert.run(b2, inst2, day, '17:30', '19:00', 'Taekwondo - Teens & Adults', 'Yellow-Black');
}

// Attendance (last 7 days, mix of present/absent)
const attInsert = db.prepare(`
  INSERT OR IGNORE INTO attendance (student_id, date, status, marked_by)
  VALUES (?, ?, ?, ?)
`);
const today = new Date();
for (let i = 0; i < 7; i++) {
  const d = new Date(today);
  d.setDate(d.getDate() - i);
  const dateStr = d.toISOString().slice(0, 10);
  studentIds.forEach((sid, idx) => {
    const status = (idx + i) % 4 === 0 ? 'absent' : 'present';
    attInsert.run(sid, dateStr, status, inst1);
  });
}

// Fees
const feeInsert = db.prepare(`
  INSERT INTO fees (student_id, amount, month, year, payment_date, payment_method, status)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);
const currentMonth = today.toLocaleString('en-US', { month: 'long' });
const currentYear = today.getFullYear();
const lastMonthDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
const lastMonth = lastMonthDate.toLocaleString('en-US', { month: 'long' });
const lastMonthYear = lastMonthDate.getFullYear();

studentIds.forEach((sid, idx) => {
  // Last month paid
  feeInsert.run(sid, 1500, lastMonth, lastMonthYear, today.toISOString().slice(0,10), 'UPI', 'paid');
  // Current month: half paid, half pending
  feeInsert.run(sid, 1500, currentMonth, currentYear, idx % 2 === 0 ? today.toISOString().slice(0,10) : null, idx % 2 === 0 ? 'Cash' : null, idx % 2 === 0 ? 'paid' : 'pending');
});

// Holidays
const holInsert = db.prepare(`INSERT OR IGNORE INTO holidays (date, name) VALUES (?, ?)`);
holInsert.run('2026-01-26', 'Republic Day');
holInsert.run('2026-08-15', 'Independence Day');
holInsert.run('2026-10-02', 'Gandhi Jayanti');

console.log('✅ Seed completed!');
console.log('');
console.log('🔑 Login credentials:');
console.log('');
console.log('   📌 STUDENTS (30 accounts) — password: admin123');
console.log('   student1, student2, student3, ... student30');
console.log('');
console.log('   📌 INSTRUCTORS (15 accounts) — password: inst123');
console.log('   instructor1, instructor2, instructor3, ... instructor15');

