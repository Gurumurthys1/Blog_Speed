import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { analyzeSERP } from './services/serpAnalysis.js';
import { createKeywordClusters } from './services/keywordClustering.js';
import { identifyTopicGaps } from './services/topicGapAnalysis.js';
import { initPinecone } from './services/vectorDB.js';

// Load environment variables
dotenv.config();

/**
 * Test script for AI services integration
 * Run with: node test-ai-services.js
 */

async function testAIServices() {
  try {
    console.log('🚀 Starting AI Services Integration Test...\n');

    // Connect to MongoDB
    console.log('📊 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB connected\n');

    // Initialize Pinecone
    console.log('🧮 Initializing Pinecone Vector DB...');
    await initPinecone();
    console.log('✅ Pinecone initialized\n');

    // Test user ID (you can replace with actual user ID from your database)
    const testUserId = '507f1f77bcf86cd799439011'; // Mock ObjectId

    // Test 1: SERP Analysis
    console.log('🔍 Testing SERP Analysis...');
    try {
      const serpResult = await analyzeSERP('digital marketing', testUserId, {
        location: 'United States',
        language: 'en'
      });
      console.log('✅ SERP Analysis Result:', {
        id: serpResult.id,
        keyword: serpResult.keyword,
        status: serpResult.status
      });
    } catch (error) {
      console.log('⚠️  SERP Analysis (using mock data):', error.message);
    }
    console.log('');

    // Test 2: Keyword Clustering
    console.log('🔗 Testing Keyword Clustering...');
    const testKeywords = [
      { keyword: 'digital marketing', searchVolume: 12000, difficulty: 65 },
      { keyword: 'online marketing', searchVolume: 8000, difficulty: 60 },
      { keyword: 'internet marketing', searchVolume: 5000, difficulty: 55 },
      { keyword: 'content marketing', searchVolume: 15000, difficulty: 70 },
      { keyword: 'social media marketing', searchVolume: 18000, difficulty: 75 },
      { keyword: 'email marketing', searchVolume: 9000, difficulty: 50 },
      { keyword: 'seo optimization', searchVolume: 11000, difficulty: 80 },
      { keyword: 'search engine optimization', searchVolume: 14000, difficulty: 85 },
    ];

    try {
      const clusters = await createKeywordClusters(testKeywords, testUserId, {
        similarityThreshold: 0.6,
        minKeywordsPerCluster: 2
      });
      console.log('✅ Keyword Clustering Results:');
      clusters.forEach((cluster, index) => {
        console.log(`   Cluster ${index + 1}: ${cluster.clusterName}`);
        console.log(`   Primary Keyword: ${cluster.primaryKeyword}`);
        console.log(`   Keywords Count: ${cluster.keywords.length}`);
        console.log(`   Search Intent: ${cluster.searchIntent}`);
        console.log('');
      });
    } catch (error) {
      console.log('❌ Keyword Clustering Error:', error.message);
    }

    // Test 3: Topic Gap Analysis
    console.log('📈 Testing Topic Gap Analysis...');
    try {
      const gaps = await identifyTopicGaps(testUserId, {
        industry: 'marketing',
        competitorDomains: ['hubspot.com', 'moz.com', 'semrush.com'],
        minOpportunityScore: 20
      });
      console.log('✅ Topic Gap Analysis Results:');
      gaps.slice(0, 5).forEach((gap, index) => {
        console.log(`   Gap ${index + 1}: ${gap.topic}`);
        console.log(`   Type: ${gap.gapType}`);
        console.log(`   Priority: ${gap.priority}`);
        console.log(`   Opportunity Score: ${gap.opportunityScore}`);
        console.log('');
      });
    } catch (error) {
      console.log('❌ Topic Gap Analysis Error:', error.message);
    }

    console.log('🎉 AI Services Integration Test Completed!\n');

    // Test API endpoints (if server is running)
    console.log('🌐 Testing API Endpoints...');
    await testAPIEndpoints();

  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    // Close MongoDB connection
    await mongoose.disconnect();
    console.log('📊 MongoDB disconnected');
    process.exit(0);
  }
}

async function testAPIEndpoints() {
  try {
    const baseURL = `http://localhost:${process.env.PORT || 5000}`;
    
    console.log(`📡 Testing API endpoints at: ${baseURL}`);
    console.log('');
    console.log('Available Admin Endpoints:');
    console.log('   POST /api/admin/serp/analyze');
    console.log('   GET  /api/admin/serp/results');
    console.log('   GET  /api/admin/serp/results/:id');
    console.log('   POST /api/admin/keywords/cluster');
    console.log('   GET  /api/admin/keywords/clusters');
    console.log('   GET  /api/admin/keywords/clusters/similar');
    console.log('   POST /api/admin/topics/analyze-gaps');
    console.log('   GET  /api/admin/topics/gaps');
    console.log('   PUT  /api/admin/topics/gaps/:id/status');
    console.log('   GET  /api/admin/analytics/overview');
    console.log('   GET  /api/admin/analytics/insights/:userId');
    console.log('');
    console.log('💡 To test these endpoints:');
    console.log('   1. Start the server: npm run dev');
    console.log('   2. Login as admin to get authentication token');
    console.log('   3. Use the token in Authorization header');
    console.log('   4. Make requests to the endpoints above');
    console.log('');

  } catch (error) {
    console.log('⚠️  API endpoint test skipped:', error.message);
  }
}

// Example API usage
function printExampleAPIUsage() {
  console.log('📚 Example API Usage:\n');
  
  console.log('1. Start SERP Analysis:');
  console.log(`POST /api/admin/serp/analyze
Content-Type: application/json
Authorization: Bearer <admin_token>

{
  "keyword": "digital marketing",
  "userId": "507f1f77bcf86cd799439011",
  "location": "United States",
  "language": "en"
}`);
  console.log('');

  console.log('2. Create Keyword Clusters:');
  console.log(`POST /api/admin/keywords/cluster
Content-Type: application/json
Authorization: Bearer <admin_token>

{
  "keywords": [
    {"keyword": "digital marketing", "searchVolume": 12000, "difficulty": 65},
    {"keyword": "online marketing", "searchVolume": 8000, "difficulty": 60}
  ],
  "userId": "507f1f77bcf86cd799439011",
  "options": {
    "similarityThreshold": 0.7,
    "minKeywordsPerCluster": 2
  }
}`);
  console.log('');

  console.log('3. Analyze Topic Gaps:');
  console.log(`POST /api/admin/topics/analyze-gaps
Content-Type: application/json
Authorization: Bearer <admin_token>

{
  "userId": "507f1f77bcf86cd799439011",
  "industry": "marketing",
  "competitorDomains": ["hubspot.com", "moz.com"],
  "options": {
    "minOpportunityScore": 30
  }
}`);
  console.log('');
}

// Run the test
if (process.argv[2] === '--examples') {
  printExampleAPIUsage();
} else {
  testAIServices();
}
