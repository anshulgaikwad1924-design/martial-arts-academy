# 🥋 Martial Arts Academy Management System

A complete management system for martial arts academies with multi-branch support, student management, attendance, fees, class scheduling, and instructor dashboards.

## 🌟 Features

### MVP Features (Implemented)
- ✅ **Admission Form** - Student registration with photo upload
- ✅ **Student Management** - CRUD operations, search, filter by branch
- ✅ **Attendance System** - Daily attendance marking with date-wise reports
- ✅ **Branch & Instructor Management** - Multi-branch support
- ✅ **Fee Management** - Track payments, dues, payment history
- ✅ **Class Scheduling** - Weekly timetable per branch
- ✅ **"Today's Class" Highlight** - Live dashboard widget
- ✅ **WhatsApp/SMS Reminders** - API endpoints ready (integrate Twilio/MSG91)
- ✅ **Instructor Dashboard** - Role-based access (Admin/Instructor)
- ✅ **Reports & Analytics** - Student count, attendance %, fees collected

## 🛠️ Tech Stack

**Backend:**
- Node.js + Express.js
- SQLite (file-based, no server setup needed)
- JWT Authentication
- Multer (file uploads)
- bcryptjs (password hashing)

**Frontend:**
- Next.js 14 (React framework)
- Tailwind CSS (responsive design)
- Axios (API calls)
- React Hot Toast (notifications)

## 📁 Project Structure

```
martial-arts-academy/
├── backend/
│   ├── src/
│   │   ├── routes/        # API endpoints
│   │   ├── middleware/    # Auth, error handlers
│   │   ├── db/            # SQLite database setup
│   │   └── server.js      # Main server file
│   ├── uploads/           # Student photos
│   └── package.json
├── frontend/
│   ├── pages/             # Next.js pages (auto-routed)
│   ├── components/        # Reusable UI components
│   ├── lib/               # API client, utils
│   ├── styles/            # Tailwind CSS
│   └── package.json
└── README.md
```

## 🚀 Quick Start

### 1. Backend Setup
```bash
cd backend
npm install
npm run dev
# API running at http://localhost:5000
```

### 2. Frontend Setup (new terminal)
```bash
cd frontend
npm install
npm run dev
# Web app running at http://localhost:3000
```

### 3. Default Login
- **Admin:** username `admin`, password `admin123`
- **Instructor:** username `instructor1`, password `inst123`

## 📱 Mobile Access
The web app is fully responsive — open `http://YOUR_IP:3000` from any phone on the same WiFi.

For a native mobile app later, the REST API at `/api/*` is mobile-ready (connect from React Native / Flutter).

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login (admin/instructor) |
| GET | `/api/students` | List all students |
| POST | `/api/students` | Add new student (admission) |
| GET | `/api/students/:id` | Get student details |
| PUT | `/api/students/:id` | Update student |
| DELETE | `/api/students/:id` | Delete student |
| GET | `/api/branches` | List branches |
| POST | `/api/branches` | Add branch |
| GET | `/api/instructors` | List instructors |
| POST | `/api/instructors` | Add instructor |
| POST | `/api/attendance` | Mark attendance |
| GET | `/api/attendance/:date` | Get attendance by date |
| GET | `/api/fees/student/:id` | Get student fees |
| POST | `/api/fees/pay` | Record fee payment |
| GET | `/api/schedule` | Get full weekly schedule |
| GET | `/api/schedule/today` | Get today's classes |
| POST | `/api/schedule` | Add class to schedule |
| POST | `/api/notifications/whatsapp` | Send WhatsApp message |
| GET | `/api/dashboard/stats` | Dashboard statistics |

## 🔮 Future Enhancements
- Belt examination & certificate generation (PDF + QR)
- Tournament registration & payment gateway
- Achievement showcase with photo gallery
- Push notifications (Firebase)
- Branch locator with Google Maps
- Feedback & review system
- Franchise inquiry system

## 📝 Customization
Replace placeholders in:
- `frontend/lib/config.js` → Academy name, logo, colors
- `backend/src/db/seed.js` → Sample branches, instructors

## 📄 License
MIT — Use freely for your academy.
