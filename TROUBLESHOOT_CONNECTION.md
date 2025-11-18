# Connection Error Troubleshooting Guide

## 🔴 Error Symptoms

From your screenshot, you're seeing:
- Network requests failing (xhr errors)
- Signup page showing but API calls not working
- Status codes showing 0 (connection refused)

## ✅ Quick Fixes (Try These First)

### 1. Ensure Backend Server is Running

```bash
cd server
npm start
```

**Expected output**:
```
🚀 Server running on port 5001
📝 Workflow API available at http://localhost:5001/api/workflow
✅ MongoDB Connected: cluster0.7j5btbz.mongodb.net
```

**If you see errors**, check:
- [ ] Node.js installed? (`node --version`)
- [ ] Dependencies installed? (`npm install`)
- [ ] Port 5001 available? (not used by another app)
- [ ] `.env` file exists?

### 2. Run Connection Diagnostic

```bash
cd server
node test-connection.js
```

This will check:
- ✅ Environment variables
- ✅ Server connectivity
- ✅ MongoDB connection
- ✅ API endpoints
- ✅ CORS configuration
- ✅ API keys

### 3. Verify Client Configuration

Check `client/.env`:
```env
VITE_API_BASE_URL=http://localhost:5001
VITE_API_URL=http://localhost:5001
```

**If changed**, restart client:
```bash
cd client
npm run dev
```

### 4. Clear Browser Cache

1. Open DevTools (F12)
2. Right-click refresh button
3. Select "Empty cache and hard refresh"
4. Or: Ctrl+Shift+Delete → Clear all

### 5. Check Firewall

Ensure port 5001 is not blocked:

**Windows**:
```bash
netstat -ano | findstr :5001
```

**Mac/Linux**:
```bash
lsof -i :5001
```

If port is in use, change in `server/.env`:
```env
PORT=5002
```

Then update `client/.env`:
```env
VITE_API_BASE_URL=http://localhost:5002
```

## 🔍 Detailed Troubleshooting

### Issue: "Cannot GET /api/auth/signup"

**Cause**: Server not running or route not found

**Fix**:
1. Check server is running: `npm start` in server folder
2. Verify auth route exists: `server/routes/auth.js`
3. Check route is registered in `server/server.js`

### Issue: "CORS Error"

**Cause**: Client origin not allowed

**Fix**:
1. Check `server/.env`:
   ```env
   CLIENT_URL=http://localhost:5173
   ```
2. Restart server: `npm start`
3. Clear browser cache

### Issue: "Connection Refused"

**Cause**: Server not running or wrong port

**Fix**:
1. Verify server running: `npm start`
2. Check port: `server/.env` → `PORT=5001`
3. Check client config: `client/.env` → `VITE_API_BASE_URL=http://localhost:5001`

### Issue: "Network Error 0"

**Cause**: Server crashed or not responding

**Fix**:
1. Check server logs for errors
2. Restart server: `npm start`
3. Check MongoDB connection
4. Check API keys in `.env`

### Issue: "401 Unauthorized"

**Cause**: Authentication token missing or invalid

**Fix**:
1. This is normal for signup (no token needed)
2. Check browser console for actual error
3. Verify auth middleware is correct

## 🧪 Manual Testing

### Test 1: Health Check

```bash
curl http://localhost:5001/health
```

**Expected response**:
```json
{"status":"ok","message":"Blogspeed API is running"}
```

### Test 2: Signup

```bash
curl -X POST http://localhost:5001/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123"
  }'
```

**Expected response**:
```json
{
  "success": true,
  "data": {
    "user": {...},
    "token": "..."
  }
}
```

### Test 3: Check CORS

```bash
curl -X OPTIONS http://localhost:5001/api/auth/signup \
  -H "Origin: http://localhost:5173" \
  -H "Access-Control-Request-Method: POST" \
  -v
```

Should see `Access-Control-Allow-Origin: http://localhost:5173`

## 📋 Checklist

Before troubleshooting, verify:

- [ ] Backend server running on port 5001
- [ ] Frontend running on port 5173
- [ ] MongoDB connected
- [ ] `.env` files configured
- [ ] API keys valid
- [ ] CORS allows client origin
- [ ] No firewall blocking ports
- [ ] Browser cache cleared

## 🔧 Common Solutions

### Solution 1: Restart Everything

```bash
# Terminal 1: Kill server
Ctrl+C

# Terminal 2: Kill client
Ctrl+C

# Terminal 1: Restart server
cd server
npm start

# Terminal 2: Restart client
cd client
npm run dev
```

### Solution 2: Reinstall Dependencies

```bash
# Server
cd server
rm -rf node_modules
npm install
npm start

# Client
cd client
rm -rf node_modules
npm install
npm run dev
```

### Solution 3: Check Configuration

```bash
# Server
cat server/.env | grep -E "PORT|CLIENT_URL|MONGODB"

# Client
cat client/.env
```

### Solution 4: View Server Logs

```bash
cd server
npm start 2>&1 | tee server.log
```

Check `server.log` for errors

## 🐛 Debug Mode

### Enable Verbose Logging

**Server** (`server/server.js`):
```javascript
// Add before routes
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});
```

**Client** (`client/src/services/workflowService.js`):
```javascript
apiClient.interceptors.request.use((config) => {
  console.log(`[API] ${config.method.toUpperCase()} ${config.url}`);
  return config;
});
```

### Check Network Tab

1. Open DevTools (F12)
2. Go to Network tab
3. Try signup
4. Click on failed request
5. Check:
   - Status code
   - Response headers
   - Response body
   - Request headers

## 📞 Getting Help

If still having issues:

1. **Check logs**: Look at server console output
2. **Run diagnostic**: `node test-connection.js`
3. **Test manually**: Use cURL commands above
4. **Check DevTools**: Network tab shows actual errors
5. **Review `.env`**: Verify all variables set

## ✅ Verification

Once fixed, verify:

1. ✅ Health check works: `curl http://localhost:5001/health`
2. ✅ Signup works: Can create account
3. ✅ Login works: Can login with credentials
4. ✅ API test page works: `http://localhost:5173/api-test`
5. ✅ All tests pass: Green checkmarks

## 🎯 Next Steps

Once connection is working:

1. Complete signup
2. Go through onboarding
3. Start workflow
4. Generate blogs

---

**Connection Fixed!** 🎉

If you still have issues, check:
- Server logs
- Browser DevTools
- Firewall settings
- Environment variables
