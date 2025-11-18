# Testing Blog Speed with Sample Data

## 📋 Overview

This guide shows how to test the Blog Speed workflow using sample data provided in `sample-workflow-data.json` and `SAMPLE_DATA.md`.

---

## 🚀 Quick Start

### **Step 1: Ensure Backend is Running**

```bash
cd server
npm start
```

Expected output:
```
✅ Pinecone initialized successfully
🚀 Server running on port 5001
✅ MongoDB Connected
```

### **Step 2: Get Authentication Token**

First, create an account or login to get a token:

```bash
# Signup
curl -X POST http://localhost:5001/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123"
  }'
```

Response:
```json
{
  "success": true,
  "data": {
    "user": {...},
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Save the token** - you'll need it for all requests.

---

## 🧪 Testing Each Stage

### **Stage 1: SERP Analysis**

**Command**:
```bash
curl -X POST http://localhost:5001/api/workflow/serp-analysis \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "keywords": ["digital marketing", "SEO", "content strategy"]
  }'
```

**Expected Response**:
```json
{
  "success": true,
  "data": {
    "keywordsAnalyzed": [
      {
        "keyword": "digital marketing",
        "searchVolume": 8500,
        "cpc": 2.45,
        "competition": 0.72,
        "difficulty": "high"
      }
    ],
    "avgCompetition": 0.72,
    "competitors": [...],
    "opportunities": [...]
  }
}
```

**Validation**:
- ✅ `success` is `true`
- ✅ `keywordsAnalyzed` has 3 items
- ✅ Each keyword has all fields
- ✅ `avgCompetition` is between 0-1
- ✅ `competitors` array is populated

---

### **Stage 2: Keyword Clustering**

**Command**:
```bash
curl -X POST http://localhost:5001/api/workflow/keyword-clustering \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "keywords": ["digital marketing", "SEO", "content strategy", "social media marketing", "email marketing"],
    "serpData": null
  }'
```

**Expected Response**:
```json
{
  "success": true,
  "data": {
    "clusters": [
      {
        "theme": "Core Digital Marketing",
        "keywords": ["digital marketing", "SEO", "content strategy"],
        "avgSearchVolume": 6033,
        "avgCompetition": 0.72,
        "similarity": 0.88,
        "description": "Main digital marketing channels"
      }
    ],
    "totalKeywords": 5
  }
}
```

**Validation**:
- ✅ `success` is `true`
- ✅ `clusters` array has items
- ✅ Each cluster has `theme`, `keywords`, `similarity`
- ✅ `totalKeywords` matches input

---

### **Stage 3: Topic Gap Identification**

**Command**:
```bash
curl -X POST http://localhost:5001/api/workflow/topic-gaps \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "clusters": [
      {
        "theme": "Core Digital Marketing",
        "keywords": ["digital marketing", "SEO", "content strategy"],
        "avgSearchVolume": 6033,
        "avgCompetition": 0.72,
        "similarity": 0.88
      }
    ],
    "serpData": null
  }'
```

**Expected Response**:
```json
{
  "success": true,
  "data": {
    "gaps": [
      {
        "topic": "Complete Guide to Digital Marketing 2024",
        "description": "Comprehensive guide...",
        "opportunityScore": 88,
        "relatedKeywords": ["digital marketing", "SEO"],
        "competitorCount": 5,
        "recommendedContentType": "Guide",
        "rationale": "High search volume..."
      }
    ],
    "totalGaps": 3
  }
}
```

**Validation**:
- ✅ `success` is `true`
- ✅ `gaps` array has items
- ✅ `opportunityScore` is 0-100
- ✅ Each gap has all required fields

---

### **Stage 4: Generate Topics**

**Command**:
```bash
curl -X POST http://localhost:5001/api/workflow/generate-topics \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "gaps": [
      {
        "topic": "Complete Guide to Digital Marketing 2024",
        "description": "Comprehensive guide...",
        "opportunityScore": 88,
        "relatedKeywords": ["digital marketing", "SEO"],
        "competitorCount": 5,
        "recommendedContentType": "Guide",
        "rationale": "High search volume"
      }
    ],
    "clusters": [],
    "preferences": {}
  }'
```

**Expected Response**:
```json
{
  "success": true,
  "data": {
    "topics": [
      {
        "id": "topic-1",
        "title": "Complete Guide to Digital Marketing 2024",
        "description": "Comprehensive guide...",
        "status": "ready",
        "estimatedLength": 3500,
        "difficulty": "hard",
        "keywords": ["digital marketing", "SEO"],
        "outline": ["Introduction", "Chapter 1", ...]
      }
    ],
    "totalTopics": 1
  }
}
```

**Validation**:
- ✅ `success` is `true`
- ✅ `topics` array has items
- ✅ Each topic has `id`, `title`, `outline`
- ✅ `estimatedLength` is reasonable (500-5000)

---

### **Stage 5: Generate Content**

**Command**:
```bash
curl -X POST http://localhost:5001/api/workflow/generate-content \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "topicId": "topic-1",
    "prompt": "Write a comprehensive guide to digital marketing 2024 covering SEO, content strategy, social media, and email marketing.",
    "resources": [
      {
        "title": "HubSpot Digital Marketing Guide",
        "url": "https://blog.hubspot.com/marketing/digital-marketing"
      }
    ],
    "preferences": {}
  }'
```

**Expected Response**:
```json
{
  "success": true,
  "data": {
    "id": "topic-1",
    "title": "Complete Guide to Digital Marketing 2024",
    "content": "# Complete Guide to Digital Marketing 2024\n\n## Introduction\n...",
    "wordCount": 2847,
    "seoScore": 92,
    "readability": "Easy",
    "sources": [...]
  }
}
```

**Validation**:
- ✅ `success` is `true`
- ✅ `content` is not empty
- ✅ `wordCount` is 500-5000
- ✅ `seoScore` is 0-100
- ✅ `readability` is valid

---

## 🎯 Testing via UI

### **Method 1: Use Frontend Workflow**

1. Start frontend: `npm run dev`
2. Open `http://localhost:5173`
3. Login with test account
4. Click "Start Workflow"
5. Enter sample keywords:
   ```
   digital marketing, SEO, content strategy
   ```
6. Follow through all 5 stages
7. Verify output matches samples

### **Method 2: Use API Test Page**

1. Open `http://localhost:5173/api-test`
2. Click "Run All Tests"
3. View results for each endpoint
4. Check for ✅ or ❌

---

## 📊 Sample Data Sets

### **Set 1: Digital Marketing** (Recommended for testing)
```json
{
  "keywords": ["digital marketing", "SEO", "content strategy"]
}
```

### **Set 2: E-Commerce**
```json
{
  "keywords": ["best running shoes", "shoe reviews", "athletic footwear"]
}
```

### **Set 3: SaaS**
```json
{
  "keywords": ["project management software", "team collaboration tools"]
}
```

### **Set 4: Local Business**
```json
{
  "keywords": ["plumber near me", "emergency plumbing"]
}
```

### **Set 5: Health & Fitness**
```json
{
  "keywords": ["weight loss tips", "fitness routine", "healthy diet"]
}
```

---

## 🔍 Debugging Tips

### **If you get 500 error**:

1. Check server logs:
   ```
   Look at terminal where you ran `npm start`
   ```

2. Verify token is valid:
   ```bash
   # Token should start with "eyJ"
   echo YOUR_TOKEN
   ```

3. Check request format:
   ```bash
   # Ensure JSON is valid
   # Use online JSON validator
   ```

4. Restart server:
   ```bash
   npm start
   ```

### **If response is empty**:

1. Check if OpenAI API key is set:
   ```bash
   echo $OPENAI_API_KEY
   ```

2. Verify mock data is being used:
   ```bash
   # Check server logs for "Using mock data"
   ```

3. Try simpler input:
   ```json
   {"keywords": ["test"]}
   ```

### **If token is invalid**:

1. Create new account:
   ```bash
   curl -X POST http://localhost:5001/api/auth/signup \
     -H "Content-Type: application/json" \
     -d '{
       "name": "New User",
       "email": "newuser@example.com",
       "password": "password123"
     }'
   ```

2. Use new token in requests

---

## ✅ Complete Test Checklist

- [ ] Backend running on port 5001
- [ ] Can create account
- [ ] Can get authentication token
- [ ] SERP Analysis returns data
- [ ] Keyword Clustering works
- [ ] Topic Gaps identified
- [ ] Topics generated
- [ ] Content generated
- [ ] Word count is accurate
- [ ] SEO score is valid
- [ ] All responses have `success: true`
- [ ] No 500 errors
- [ ] No CORS errors
- [ ] Frontend can call all endpoints

---

## 📈 Performance Testing

### **Expected Response Times**:

| Stage | Time |
|-------|------|
| SERP Analysis | 1-2 seconds |
| Keyword Clustering | 2-3 seconds |
| Topic Gaps | 2-3 seconds |
| Generate Topics | 3-5 seconds |
| Generate Content | 5-10 seconds |
| **Total** | **15-25 seconds** |

### **Test with Postman**:

1. Download Postman
2. Import collection from `sample-workflow-data.json`
3. Set `token` variable
4. Run requests in sequence
5. Check response times

---

## 🎉 Success Criteria

✅ All stages complete without errors
✅ Response times are reasonable
✅ Content is well-formatted
✅ SEO scores are 80+
✅ Word counts are 1500-3500
✅ No CORS or auth errors
✅ Frontend can generate blogs

---

## 📝 Logging Output

To see detailed logs, add this to `server.js`:

```javascript
// Add logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});
```

Then check terminal for request logs.

---

## 🚀 Next Steps

1. ✅ Test all 5 stages
2. ✅ Verify response formats
3. ✅ Check performance
4. ✅ Test error handling
5. ✅ Generate sample blogs
6. ✅ Deploy to production

---

**Ready to test? Start with Stage 1!** 🎯

Use the sample data provided and follow the commands above to test each endpoint.
