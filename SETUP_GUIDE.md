# AgroCare Setup Guide - Troubleshooting

## Quick Fix for Common Issues

### Issue 1: MongoDB Connection Error (EREFUSED)

**Error:** `querySrv EREFUSED _mongodb._tcp.agrocare.vqnwbcd.mongodb.net`

**Solutions:**

1. **Check MongoDB Atlas IP Whitelist:**
   - Go to [MongoDB Atlas](https://cloud.mongodb.com/)
   - Navigate to: Network Access → IP Access List
   - Click "Add IP Address"
   - Add `0.0.0.0/0` (allows all IPs - for development only)
   - Or add your current IP address

2. **Verify Connection String:**
   - Check `backend/.env` file exists
   - Format should be: `mongodb+srv://username:password@cluster.mongodb.net/agrocare?retryWrites=true&w=majority`
   - Make sure username and password are URL-encoded (replace special characters)
   - Example: `password@123` becomes `password%40123`

3. **Test Connection:**
   ```bash
   cd backend
   node test-mongo-connection.js
   ```

4. **Alternative: Use Local MongoDB:**
   ```env
   MONGO_URI=mongodb://localhost:27017/agrocare
   ```

### Issue 2: Frontend Blank Page

**Possible Causes:**

1. **Backend Not Running:**
   - Start backend first: `cd backend && npm start`
   - Backend should be on `http://localhost:5000`

2. **Check Browser Console:**
   - Open browser DevTools (F12)
   - Check Console tab for errors
   - Check Network tab for failed requests

3. **Clear Cache:**
   - Hard refresh: `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)
   - Or clear browser cache

4. **Check Environment Variables:**
   - Frontend uses proxy, so no `.env` needed for development
   - If using production build, create `frontend/.env`:
     ```env
     VITE_API_BASE_URL=http://localhost:5000
     ```

## Complete Setup Steps

### 1. Backend Setup

```bash
cd backend
npm install

# Create .env file
cat > .env << EOF
MONGO_URI=mongodb+srv://your-username:your-password@your-cluster.mongodb.net/agrocare?retryWrites=true&w=majority
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
PORT=5000
OPENWEATHER_API_KEY=your-key-optional
OPENAI_API_KEY=your-key-optional
GEMINI_API_KEY=your-key-optional
EOF

# Test MongoDB connection
node test-mongo-connection.js

# Start backend
npm start
```

### 2. Frontend Setup

```bash
cd frontend
npm install

# Start frontend (no .env needed for dev - uses proxy)
npm run dev
```

### 3. Verify Everything Works

1. Backend should show: `Backend running on http://localhost:5000`
2. Frontend should show: `Local: http://localhost:8080/`
3. Open browser: `http://localhost:8080`
4. Check browser console for errors

## Common Error Messages

### "Missing MONGO_URI in .env"
- Create `backend/.env` file with MONGO_URI

### "MongoDB connection error"
- Check IP whitelist in MongoDB Atlas
- Verify connection string format
- Test with: `node backend/test-mongo-connection.js`

### "Failed to fetch" in browser
- Backend not running
- Check backend is on port 5000
- Check CORS settings

### Blank white page
- Check browser console (F12)
- Verify all npm packages installed
- Try clearing cache and hard refresh

## Still Having Issues?

1. Check all services are running:
   - Backend: `http://localhost:5000/api/health`
   - Frontend: `http://localhost:8080`

2. Verify MongoDB Atlas:
   - Cluster is not paused
   - Database user exists
   - IP whitelist includes your IP

3. Check logs:
   - Backend terminal for errors
   - Browser console (F12) for frontend errors

4. Restart everything:
   ```bash
   # Stop all processes (Ctrl+C)
   # Then restart:
   cd backend && npm start
   # In another terminal:
   cd frontend && npm run dev
   ```
