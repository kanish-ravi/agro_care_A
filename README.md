# AGROCARE AI – Intelligent Crop Planning, Monitoring & Guidance Platform

A full-stack MERN application with AI-powered crop recommendations, real-time weather integration, cultivation tracking, and intelligent farming guidance.

## 🚀 Tech Stack

- **Frontend:** React.js (JSX), Tailwind CSS, Vite
- **Backend:** Node.js, Express.js, MongoDB, JWT Authentication
- **AI API:** Flask (Python) with OpenAI/Gemini integration
- **External APIs:** OpenWeatherMap, Geolocation API, Wikipedia API

## 📁 Project Structure

```
AgroCare/
├── frontend/          # React frontend (JSX + Tailwind)
├── backend/          # Express + MongoDB backend
├── ai-api/           # Flask AI microservices
└── README.md
```

## 🛠️ Setup Instructions

### Prerequisites

- Node.js (v18+)
- Python (v3.8+)
- MongoDB Atlas account (or local MongoDB)
- OpenWeatherMap API key (optional, falls back to Open-Meteo)
- OpenAI API key OR Gemini API key (optional, for chatbot)

### 1. MongoDB Setup

1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a database user
3. Get your connection string (format: `mongodb+srv://user:password@cluster.mongodb.net/agrocare?retryWrites=true&w=majority`)
4. Add it to `backend/.env` (see below)

### 2. Backend Setup

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
MONGO_URI=mongodb+srv://your-username:your-password@your-cluster.mongodb.net/agrocare?retryWrites=true&w=majority
JWT_SECRET=your-long-random-secret-key-here
FLASK_BASE_URL=http://localhost:8000
PORT=5000
OPENWEATHER_API_KEY=your-openweather-api-key-optional
OPENAI_API_KEY=your-openai-api-key-optional
GEMINI_API_KEY=your-gemini-api-key-optional
```

Start backend:

```bash
npm start
# or for development with auto-reload:
npm run dev
```

Backend runs on `http://localhost:5000`

### 3. AI API Setup (Flask)

```bash
cd ai-api
pip install -r requirements.txt
```

Start Flask server:

```bash
python app.py
```

Flask runs on `http://localhost:8000`

### 4. Frontend Setup

```bash
cd frontend
npm install
```

Create `frontend/.env` (optional, for custom API URLs):

```env
VITE_API_BASE_URL=http://localhost:5000
VITE_CHAT_API_URL=http://localhost:5000/api/ai/chatbot
VITE_OPENWEATHER_API_KEY=your-key-for-reverse-geocoding-optional
```

Start frontend:

```bash
npm run dev
```

Frontend runs on `http://localhost:8080`

## ✨ Features Implemented

### ✅ Authentication
- Signup with username, email, password, confirm password
- Login with username OR email + password
- JWT-based authentication
- Secure password hashing (bcrypt)

### ✅ Location Feature
- **Current Location:** Browser Geolocation API with reverse geocoding
- **Manual Input:** Type location manually
- Location saved in user profile (city, state, country, lat/lon)
- Available everywhere: Signup, Profile, Crop Suitability, Dashboard

### ✅ Chatbot (AgroBot)
- Integrated with OpenAI API (primary) or Gemini API (fallback)
- Provides agricultural guidance
- Includes proof links for crop mentions
- Responsive floating button
- Message history

### ✅ Crop Recommendations
- Real-time recommendations based on location and weather
- Each crop includes:
  - Suitability Score
  - Expected Yield
  - Water Requirement
  - Growing Period
  - Profit Estimate
  - Soil Suitability
  - **Proof Links:** Wikipedia, FAO, ICAR, Government sites

### ✅ CurrentCrop Feature
- Start cultivation tracking
- Daily weather-based guidance:
  - Water requirement calculation
  - Fertilizer suggestions
  - Pest control (natural products)
  - Growth stage tracking
- Lifecycle stages: Seeding → Germination → Vegetative → Flowering → Harvest
- Profit/Loss summary after completion

### ✅ Notifications (Login-Only)
- Shown only when user logs in
- Includes:
  - Current weather
  - Water needed today
  - Rain alerts
  - Important cultivation suggestions

### ✅ Profile Management
- View username, email, display name
- Update location (current or manual)
- View current crop status

### ✅ Dashboard
- Current location display
- Real-time weather
- Active crop status
- Quick action cards
- Login-time notifications

### ✅ Market Prices
- Crop price display with trends
- Price history charts
- Profit estimator
- **Proof links** for each crop

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login (username or email)

### Weather
- `GET /api/weather/today` - Get today's weather (requires auth)

### Current Crop
- `GET /api/current-crop` - Get active crop
- `POST /api/current-crop/start` - Start new cultivation
- `GET /api/current-crop/today` - Get today's guidance
- `PATCH /api/current-crop/stage` - Update crop stage
- `POST /api/current-crop/complete` - Complete cultivation

### Notifications
- `GET /api/notifications` - Get login-time notifications (requires auth)

### Crop Recommendations
- `POST /api/crop-recommendation` - Get crop recommendations with proof links

### AI Services
- `POST /api/ai/chatbot` - Chatbot (OpenAI/Gemini)
- `POST /api/ai/crop-advisor` - Crop advisor
- `POST /api/ai/disease-detect` - Disease detection

### Profile
- `POST /api/profile/update-location` - Update user location

## 📱 Responsive Design

All pages are fully responsive:
- **Mobile:** Optimized layouts, touch-friendly
- **Tablet:** Adaptive grid layouts
- **Desktop:** Full feature access

## 🔒 Security

- JWT authentication
- Password hashing (bcrypt)
- CORS configured
- Environment variables for secrets

## 🎨 UI/UX

- Green & Gold color theme (agricultural)
- Tailwind CSS only (no custom CSS)
- Smooth animations (Framer Motion)
- Clean, farmer-friendly interface
- Accessible components

## 📝 Notes

- **OpenWeatherMap API:** Optional but recommended for accurate weather. Falls back to Open-Meteo (free, no key).
- **AI Chatbot:** Works with OpenAI or Gemini API keys. Falls back to rule-based responses if no key provided.
- **Location:** Uses browser Geolocation API. Requires HTTPS in production (works on localhost for development).

## 🚀 Production Deployment

1. Set environment variables in production
2. Use HTTPS for Geolocation API
3. Configure CORS for your domain
4. Set strong JWT_SECRET
5. Use MongoDB Atlas production cluster
6. Deploy frontend (Vite build) to Vercel/Netlify
7. Deploy backend to Railway/Render/Heroku
8. Deploy Flask API to Railway/Render

## 📞 Support

For issues or questions, check:
- Backend logs: `backend/` terminal
- Frontend console: Browser DevTools
- Flask logs: `ai-api/` terminal

---

**Built with ❤️ for farmers**
