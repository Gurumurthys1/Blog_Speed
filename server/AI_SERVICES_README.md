# Blog Speed AI Services

This document describes the AI-powered services implemented in the Blog Speed platform for competitive analysis and content intelligence.

## 🚀 Overview

The AI services connect your vector database to competitive analysis through three main components:

1. **SERP Analysis** - Analyze search engine results for competitive intelligence
2. **Keyword Clustering** - Group related keywords using semantic similarity
3. **Topic Gap Analysis** - Identify content opportunities based on competitor analysis

## 📋 Prerequisites

### Required Environment Variables

Add these to your `.env` file:

```env
# OpenAI API for embeddings and content generation
OPENAI_API_KEY=your_openai_api_key_here

# Pinecone Vector Database
PINECONE_API_KEY=your_pinecone_api_key_here
PINECONE_INDEX=blogspeed

# SERP Analysis (SerpApi for Google Search results)
SERPAPI_KEY=your_serpapi_key_here
```

### Required Dependencies

```bash
npm install serpapi
```

## 🔍 SERP Analysis Service

Analyzes search engine results to understand competitor landscape and ranking opportunities.

### Features
- Real-time Google search results analysis
- Competitor domain identification
- Content gap detection
- Related questions extraction
- Fallback to mock data for development

### API Endpoints

#### Start SERP Analysis
```http
POST /api/admin/serp/analyze
Content-Type: application/json
Authorization: Bearer <admin_token>

{
  "keyword": "digital marketing",
  "userId": "507f1f77bcf86cd799439011",
  "location": "United States",
  "language": "en"
}
```

#### Get SERP Results
```http
GET /api/admin/serp/results?userId=507f1f77bcf86cd799439011&status=completed
```

#### Get Detailed Analysis
```http
GET /api/admin/serp/results/:id?userId=507f1f77bcf86cd799439011
```

## 🔗 Keyword Clustering Service

Groups related keywords using vector embeddings and semantic similarity analysis.

### Features
- Semantic keyword grouping using cosine similarity
- Search intent classification (informational, transactional, commercial, navigational)
- Topic category identification
- Content gap analysis per cluster
- Market opportunity scoring

### API Endpoints

#### Create Keyword Clusters
```http
POST /api/admin/keywords/cluster
Content-Type: application/json
Authorization: Bearer <admin_token>

{
  "keywords": [
    {"keyword": "digital marketing", "searchVolume": 12000, "difficulty": 65},
    {"keyword": "online marketing", "searchVolume": 8000, "difficulty": 60},
    {"keyword": "content marketing", "searchVolume": 15000, "difficulty": 70}
  ],
  "userId": "507f1f77bcf86cd799439011",
  "options": {
    "similarityThreshold": 0.7,
    "minKeywordsPerCluster": 2,
    "maxClustersPerGroup": 5
  }
}
```

#### Get Keyword Clusters
```http
GET /api/admin/keywords/clusters?userId=507f1f77bcf86cd799439011&topicCategory=Marketing
```

#### Find Similar Clusters
```http
GET /api/admin/keywords/clusters/similar?text=social media marketing&userId=507f1f77bcf86cd799439011&limit=5
```

## 📈 Topic Gap Analysis Service

Identifies content opportunities by analyzing gaps between user content and competitor strategies.

### Features
- Multi-dimensional gap analysis (keyword, content type, seasonal, competitor)
- Opportunity scoring (0-100)
- Industry-specific recommendations
- Content suggestion generation
- Priority classification

### Gap Types
- **Keyword Gaps**: Keywords competitors rank for but user doesn't target
- **Content Gaps**: Missing content formats (how-to, comparison, reviews, etc.)
- **Seasonal Gaps**: Trending topics user hasn't covered
- **Competitor Gaps**: Topics competitors cover but user doesn't

### API Endpoints

#### Analyze Topic Gaps
```http
POST /api/admin/topics/analyze-gaps
Content-Type: application/json
Authorization: Bearer <admin_token>

{
  "userId": "507f1f77bcf86cd799439011",
  "industry": "marketing",
  "competitorDomains": ["hubspot.com", "moz.com", "semrush.com"],
  "options": {
    "minOpportunityScore": 30,
    "maxGaps": 50
  }
}
```

#### Get Topic Gaps
```http
GET /api/admin/topics/gaps?userId=507f1f77bcf86cd799439011&gapType=competitor&priority=high
```

#### Update Gap Status
```http
PUT /api/admin/topics/gaps/:id/status
Content-Type: application/json
Authorization: Bearer <admin_token>

{
  "status": "in_progress",
  "userId": "507f1f77bcf86cd799439011"
}
```

## 📊 Analytics & Insights

### Analytics Overview
```http
GET /api/admin/analytics/overview?userId=507f1f77bcf86cd799439011
```

Returns comprehensive statistics across all AI services.

### User Insights
```http
GET /api/admin/analytics/insights/:userId
```

Provides detailed insights including:
- Content coverage analysis
- Keyword opportunities
- Content gaps summary
- Competitor insights
- Market position assessment

## 🧪 Testing

### Run AI Services Test
```bash
# Test all services integration
npm run test:ai

# View API usage examples
npm run test:ai:examples
```

### Manual Testing Steps

1. **Start the server**:
   ```bash
   npm run dev
   ```

2. **Login as admin** to get authentication token

3. **Test SERP Analysis**:
   - Start analysis for a keyword
   - Check status and results
   - View detailed competitor data

4. **Test Keyword Clustering**:
   - Submit keyword list
   - Review generated clusters
   - Check similarity search

5. **Test Topic Gap Analysis**:
   - Run gap analysis for a user
   - Review identified opportunities
   - Update gap statuses

## 🏗️ Database Models

### SerpResult
- Stores search engine results and competitor analysis
- Includes related questions and search metadata
- Links to vector embeddings for semantic search

### KeywordCluster
- Groups semantically similar keywords
- Includes search intent and topic categorization
- Stores market opportunity scores

### TopicGap
- Represents content opportunities
- Includes priority and opportunity scoring
- Links to competitor analysis data

## 🔧 Configuration Options

### SERP Analysis Options
```javascript
{
  location: 'United States',    // Search location
  language: 'en',              // Search language
  device: 'desktop',           // Device type
  num: 20                      // Number of results
}
```

### Keyword Clustering Options
```javascript
{
  similarityThreshold: 0.7,    // Cosine similarity threshold (0-1)
  maxClustersPerGroup: 5,      // Max clusters to generate
  minKeywordsPerCluster: 2     // Min keywords per cluster
}
```

### Topic Gap Analysis Options
```javascript
{
  industry: 'marketing',       // User's industry
  competitorDomains: [...],    // Specific competitors to analyze
  minOpportunityScore: 30,     // Minimum score threshold
  maxGaps: 50                  // Maximum gaps to return
}
```

## 🚨 Error Handling

All services include comprehensive error handling:
- Graceful fallbacks when API keys are missing
- Mock data for development environments
- Detailed error logging and user feedback
- Automatic retry mechanisms for transient failures

## 🔒 Security

- All admin endpoints require authentication
- Input validation on all parameters
- Rate limiting on API calls
- Secure handling of API keys

## 📈 Performance Considerations

- Asynchronous processing for long-running operations
- Vector database indexing for fast similarity search
- Pagination for large result sets
- Caching of frequently accessed data
- Background processing for SERP analysis

## 🛠️ Troubleshooting

### Common Issues

1. **Missing API Keys**: Services will use mock data and log warnings
2. **Vector DB Connection**: Check Pinecone configuration and network
3. **SERP API Limits**: Monitor SerpApi usage and implement rate limiting
4. **Memory Usage**: Large embeddings arrays are excluded from default queries

### Debug Mode
Set `NODE_ENV=development` for detailed logging and mock data usage.

## 🚀 Next Steps

1. **Content Generation**: Use topic gaps to generate blog content
2. **Automated Scheduling**: Schedule content creation based on opportunities
3. **Performance Tracking**: Monitor content performance against predictions
4. **Advanced Analytics**: Implement machine learning for better predictions

---

For technical support or feature requests, please refer to the main project documentation.
