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

Image not visible in Current Crop section and Increase the height and width of the images and I need images in vertical 2 images shows then other images I will scroll to see.

Once current crop added it will save permanently in database and store in Saved summary section as a new section of Crops then complete the cultivation the updated with profit & loss status should be saved in summary as a new section. Notification always shows 3 remove it. In the same once the current crop added in Alerts Section I want current weather report , market price and now, notification has some count. Day by day I want weather report , market price as Alert and If the next stage germination is near the date notify it before 2 stages of the stage.

I need three languages tamil , hindi and default english. If I change I want all english words in tamil words

Chatbot not properly response for different questions it gives same answer for every chat so make the chatbot response perfectly according to the user questions.
👋 Hello! I'm AgroBot, your AI farming assistant. How can I help you today?

Hii
Thanks for your question! For best results, combine crop suitability, risk, and resource planning modules in AgroCare AI to plan your decisions.

Which crop is suitable for summer seasons
Thanks for your question! For best results, combine crop suitability, risk, and resource planning modules in AgroCare AI to plan your decisions.

Failed to load resource: the server responded with a status of 404 (Not Found)Understand this error
:8080/api/current-crop/stage:1  Failed to load resource: the server responded with a status of 404 (Not Found)Understand this error
:8080/api/current-crop/stage:1  Failed to load resource: the server responded with a status of 404 (Not Found)Understand this error
disease-detect:1  Failed to load resource: the server responded with a status of 413 (Payload Too Large)Understand this error
api.js:26  POST http://localhost:8080/api/ai/disease-detect 413 (Payload Too Large)
apiPost @ api.js:26
handleAnalyze @ DiseaseDetection.jsx:55
callCallback2 @ chunk-T2SWDQEL.js?v=72d371c1:3674
invokeGuardedCallbackDev @ chunk-T2SWDQEL.js?v=72d371c1:3699
invokeGuardedCallback @ chunk-T2SWDQEL.js?v=72d371c1:3733
invokeGuardedCallbackAndCatchFirstError @ chunk-T2SWDQEL.js?v=72d371c1:3736
executeDispatch @ chunk-T2SWDQEL.js?v=72d371c1:7014
processDispatchQueueItemsInOrder @ chunk-T2SWDQEL.js?v=72d371c1:7034
processDispatchQueue @ chunk-T2SWDQEL.js?v=72d371c1:7043
dispatchEventsForPlugins @ chunk-T2SWDQEL.js?v=72d371c1:7051
(anonymous) @ chunk-T2SWDQEL.js?v=72d371c1:7174
batchedUpdates$1 @ chunk-T2SWDQEL.js?v=72d371c1:18913
batchedUpdates @ chunk-T2SWDQEL.js?v=72d371c1:3579
dispatchEventForPluginEventSystem @ chunk-T2SWDQEL.js?v=72d371c1:7173
dispatchEventWithEnableCapturePhaseSelectiveHydrationWithoutDiscreteEventReplay @ chunk-T2SWDQEL.js?v=72d371c1:5478
dispatchEvent @ chunk-T2SWDQEL.js?v=72d371c1:5472
dispatchDiscreteEvent @ chunk-T2SWDQEL.js?v=72d371c1:5449Understand this error
api.js:26  POST http://localhost:8080/api/ai/disease-detect 413 (Payload Too Large)