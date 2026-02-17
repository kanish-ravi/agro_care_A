# Quick Start Guide

## ✅ MongoDB Connection Test Passed!

Your MongoDB connection is working. Follow these steps to start the project:

## Step 1: Start Backend

```bash
cd backend
npm start
```

You should see:
```
MongoDB connected successfully
Backend running on http://localhost:5000
```

## Step 2: Start Frontend (in a new terminal)

```bash
cd frontend
npm run dev
```

You should see:
```
VITE v5.4.19  ready in 671 ms
➜  Local:   http://localhost:8080/
```

## Step 3: Open Browser

Open: `http://localhost:8080`

## Troubleshooting

### If backend shows MongoDB error:
1. Check MongoDB Atlas IP whitelist (add 0.0.0.0/0)
2. Test connection: `cd backend && npm run test:mongo`
3. Verify `.env` file has correct MONGO_URI

### If frontend shows blank page:
1. Open browser DevTools (F12)
2. Check Console tab for errors
3. Check Network tab - ensure backend is reachable
4. Hard refresh: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)

### Verify Backend is Running:
Visit: `http://localhost:5000/api/health`

Should return:
```json
{
  "status": "ok",
  "mongodb": "connected",
  "timestamp": "..."
}
```

## Common Issues Fixed:

✅ MongoDB connection improved with better timeout handling
✅ Frontend API calls now use proxy correctly
✅ Better error messages for debugging
✅ Health check endpoint added

## Need Help?

Check `SETUP_GUIDE.md` for detailed troubleshooting.
