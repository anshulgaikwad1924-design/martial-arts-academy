# 🚀 Quick Start Guide

## Prerequisites
- **Node.js 18+** ([download](https://nodejs.org))
- npm (comes with Node.js)

## 1️⃣ Backend Setup (Terminal 1)

```bash
cd backend
npm install
npm run seed       # Creates DB with sample data
npm run dev        # Starts API at http://localhost:5000
```

You should see:
```
🥋 Martial Arts Academy API running on http://localhost:5000
```

## 2️⃣ Frontend Setup (Terminal 2)

```bash
cd frontend
npm install
npm run dev        # Starts web app at http://localhost:3000
```

Open **http://localhost:3000** in your browser.

## 3️⃣ Login

| Role | Username | Password |
|------|----------|----------|
| Admin | `admin` | `admin123` |
| Instructor | `instructor1` | `inst123` |
| Instructor | `instructor2` | `inst123` |

## 📱 Mobile Access (Same WiFi)

1. Find your computer's local IP: `ipconfig` (Windows) or `ifconfig` (Mac/Linux)
2. On your phone browser, open: `http://YOUR_IP:3000`
3. The UI is fully responsive!

## 🔧 Configuration

### Change Academy Name & Branding
Edit `frontend/lib/config.js`:
```js
export const academyConfig = {
  name: 'Your Academy Name',
  shortName: 'YAN',
  tagline: 'Your tagline',
  logo: '🥋',
};
```

### Enable WhatsApp Notifications (Twilio)
1. Copy `backend/.env.example` to `backend/.env`
2. Fill in Twilio credentials
3. Uncomment the sending code in `backend/src/routes/notifications.js`
4. Restart the backend

### Enable SMS for India (MSG91 — cheaper than Twilio)
Use the MSG91 stub in `backend/src/routes/notifications.js`.

## 🌐 Production Deployment (Optional)

### Backend → Railway / Render
```bash
cd backend
# Set env vars: JWT_SECRET, NODE_ENV=production, TWILIO_*
# Deploy: railway up  OR  push to render
```

### Frontend → Vercel
```bash
cd frontend
# Set NEXT_PUBLIC_API_URL=https://your-backend-url
vercel --prod
```

## 🐛 Troubleshooting

| Problem | Fix |
|---------|-----|
| Port 5000 already in use | Edit `backend/.env`, set `PORT=5001`, update `frontend/next.config.js` |
| `better-sqlite3` install fails | Run `npm install --build-from-source` |
| Login fails | Re-run `npm run seed -- --reset` in backend |
| Photo upload not showing | Check `backend/uploads/` folder exists |

## 📚 What's Next?

Once your MVP is running, add these features step-by-step:
1. Belt examination & PDF certificate generator
2. Tournament registration with payment gateway (Razorpay)
3. Push notifications (Firebase Cloud Messaging)
4. Smart branch locator with Google Maps API
5. Achievement gallery with photos
6. Student feedback & review system

Each can be added as a new route + page without changing existing code.
