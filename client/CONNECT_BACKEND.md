# Quick Backend Connection Guide

## Step 1: Verify Backend is Running

Make sure your backend server is running on port 5001:

```bash
cd server
npm start
```

You should see output like:
```
Server running on port 5001
```

## Step 2: Check Environment Variables

The client `.env` files are already configured:

**File**: `client/.env`
```env
VITE_API_BASE_URL=http://localhost:5001
VITE_API_URL=http://localhost:5001
```

If your backend runs on a different port, update these values.

## Step 3: Start Client Application

```bash
cd client
npm install
npm run dev
```

The client will start on `http://localhost:5173`

## Step 4: Test the Connection

### Method 1: Use API Test Page (Recommended)

1. Login to the application
2. Navigate to: `http://localhost:5173/api-test`
3. Click **"Run All Tests"**
4. Check results - all should show ✅

### Method 2: Check Browser Console

1. Open DevTools (F12)
2. Go to Console tab
3. You should see logs like:
```
[API DEBUG] Testing connection to: http://localhost:5001
[API DEBUG] ✅ Server is connected!
```

### Method 3: Manual Health Check

Open a new terminal and run:

```bash
curl http://localhost:5001/health
```

Should return:
```json
{
  "status": "ok",
  "message": "Server is running"
}
```

## Step 5: Start the Workflow

1. Login to application
2. Go to Dashboard
3. Click **"Start Workflow"** button
4. Follow the guided steps

## Troubleshooting

### ❌ "Failed to connect to server"

**Check**:
- [ ] Backend server is running on port 5001
- [ ] No firewall blocking port 5001
- [ ] `.env` file has correct URL
- [ ] Backend CORS is configured

**Fix**:
```bash
# Restart backend
cd server
npm start
```

### ❌ "401 Unauthorized"

**Check**:
- [ ] You are logged in
- [ ] Auth token is in localStorage
- [ ] Backend auth is working

**Fix**:
- Logout and login again
- Check browser DevTools → Application → Local Storage

### ❌ "404 Not Found"

**Check**:
- [ ] Endpoint path is correct
- [ ] Backend routes are implemented
- [ ] No typos in endpoint names

**Fix**:
- Check backend implementation
- Verify endpoint exists
- Check API prefix `/api`

## Workflow Endpoints Needed

Your backend should have these endpoints:

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/workflow/serp-analysis` | Analyze search results |
| POST | `/api/workflow/keyword-clustering` | Cluster keywords |
| POST | `/api/workflow/topic-gaps` | Identify gaps |
| POST | `/api/workflow/generate-topics` | Generate topics |
| GET | `/api/workflow/resources/{id}` | Get resources |
| POST | `/api/workflow/generate-content` | Generate content |
| POST | `/api/workflow/source-map` | Create source map |
| GET | `/api/workflow/top-k/{id}` | Get top results |
| GET | `/api/workflow/history` | Get history |
| POST | `/api/workflow/feedback` | Submit feedback |
| POST | `/api/workflow/publish` | Publish blog |
| GET | `/api/workflow/status` | Get status |

## Quick Test Commands

### Test Server Connection
```bash
curl http://localhost:5001/health
```

### Test SERP Analysis (with auth token)
```bash
curl -X POST http://localhost:5001/api/workflow/serp-analysis \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"keywords": ["digital marketing"]}'
```

### Test Keyword Clustering
```bash
curl -X POST http://localhost:5001/api/workflow/keyword-clustering \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"keywords": ["digital marketing", "online marketing"]}'
```

## Expected Response Format

All endpoints should return:

```json
{
  "success": true,
  "data": {
    // endpoint-specific data
  }
}
```

Or on error:

```json
{
  "success": false,
  "message": "Error description"
}
```

## Files to Check

- **Client Config**: `client/.env`
- **API Service**: `client/src/services/workflowService.js`
- **Debug Utility**: `client/src/utils/apiDebug.js`
- **Test Page**: `client/src/pages/ApiTestPage.jsx`

## Next Steps

1. ✅ Backend running on port 5001
2. ✅ Client running on port 5173
3. ✅ API test page shows all tests passing
4. ✅ Start workflow and test blog generation

## Support

If you encounter issues:

1. Check backend logs for errors
2. Use API test page to identify failing endpoints
3. Verify response formats match expected structure
4. Check network requests in browser DevTools
5. Review backend implementation

---

**Ready to generate blogs!** 🚀
