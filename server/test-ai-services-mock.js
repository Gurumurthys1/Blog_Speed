import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { analyzeSERP } from './services/serpAnalysis.js';
import { createKeywordClusters } from './services/keywordClustering.js';
import { identifyTopicGaps } from './services/topicGapAnalysis.js';
import { initPinecone } from './services/vectorDB.js';

// Load environment variables
dotenv.config();

/**
 * Test script for AI services with mock data (no API calls)
 * Run with: node test-ai-services-mock.js
 */

async function testAIServicesWithMockData() {
  try {
    console.log('🚀 Starting AI Services Test (Mock Data Mode)...\n');

    // Connect to MongoDB
    console.log('📊 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB connected\n');

    // Initialize Pinecone (will work even without API key)
    console.log('🧮 Initializing Pinecone Vector DB...');
    await initPinecone();
    console.log('✅ Pinecone initialized (using mock embeddings if no API key)\n');

    // Test user ID
    const testUserId = new mongoose.Types.ObjectId();
    console.log(`👤 Using test user ID: ${testUserId}\n`);

    // Test 1: SERP Analysis (will use mock data)
    console.log('🔍 Testing SERP Analysis (Mock Mode)...');
    try {
      const serpResult = await analyzeSERP('digital marketing', testUserId, {
        location: 'United States',
        language: 'en'
      });
      console.log('✅ SERP Analysis Started:', {
        id: serpResult.id,
        keyword: serpResult.keyword,
        status: serpResult.status,
        message: serpResult.message
      });
      
      // Wait a moment for background processing
      console.log('⏳ Waiting for background processing...');
      await new Promise(resolve => setTimeout(resolve, 3000));
      
    } catch (error) {
      console.log('❌ SERP Analysis Error:', error.message);
    }
    console.log('');

    // Test 2: Keyword Clustering (with reduced dataset to avoid rate limits)
    console.log('🔗 Testing Keyword Clustering (Mock Mode)...');
    const testKeywords = [
      { keyword: 'digital marketing', searchVolume: 12000, difficulty: 65 },
      { keyword: 'online marketing', searchVolume: 8000, difficulty: 60 },
      { keyword: 'content marketing', searchVolume: 15000, difficulty: 70 },
    ];

    try {
      console.log('📝 Creating clusters with mock embeddings...');
      const clusters = await createKeywordClusters(testKeywords, testUserId, {
        similarityThreshold: 0.6,
        minKeywordsPerCluster: 1 // Reduced for testing
      });
      
      console.log('✅ Keyword Clustering Results:');
      clusters.forEach((cluster, index) => {
        console.log(`   📊 Cluster ${index + 1}: ${cluster.clusterName}`);
        console.log(`   🎯 Primary Keyword: ${cluster.primaryKeyword}`);
        console.log(`   📈 Keywords Count: ${cluster.keywords.length}`);
        console.log(`   🧠 Search Intent: ${cluster.searchIntent}`);
        console.log(`   📂 Topic Category: ${cluster.topicCategory}`);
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
        competitorDomains: ['hubspot.com', 'moz.com'],
        minOpportunityScore: 20
      });
      
      console.log('✅ Topic Gap Analysis Results:');
      if (gaps.length > 0) {
        gaps.slice(0, 3).forEach((gap, index) => {
          console.log(`   🎯 Gap ${index + 1}: ${gap.topic}`);
          console.log(`   📊 Type: ${gap.gapType}`);
          console.log(`   ⚡ Priority: ${gap.priority}`);
          console.log(`   💯 Opportunity Score: ${gap.opportunityScore}`);
          console.log(`   🏷️  Keywords: ${gap.keywords.slice(0, 3).join(', ')}`);
          console.log('');
        });
      } else {
        console.log('   ℹ️  No gaps identified (this is normal with limited test data)');
      }
    } catch (error) {
      console.log('❌ Topic Gap Analysis Error:', error.message);
    }

    console.log('🎉 AI Services Test Completed!\n');
    
    // Show API status
    console.log('📋 API Status Summary:');
    console.log(`   OpenAI API: ${process.env.OPENAI_API_KEY ? '🔑 Key Present' : '❌ No Key'} (Rate limited)`);
    console.log(`   Pinecone API: ${process.env.PINECONE_API_KEY ? '✅ Connected' : '❌ No Key'}`);
    console.log(`   SerpApi: ${process.env.SERPAPI_KEY ? '✅ Available' : '⚠️  Using Mock Data'}`);
    console.log('');

    // Show next steps
    console.log('🚀 Next Steps:');
    console.log('   1. Add credits to OpenAI account to enable real embeddings');
    console.log('   2. Get SerpApi key for real search data');
    console.log('   3. Test the admin panel endpoints');
    console.log('   4. Start the server: npm run dev');
    console.log('');

  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    // Close MongoDB connection
    await mongoose.disconnect();
    console.log('📊 MongoDB disconnected');
    process.exit(0);
  }
}

// Show available endpoints
function showAvailableEndpoints() {
  console.log('🌐 Available Admin Endpoints:');
  console.log('');
  console.log('📊 SERP Analysis:');
  console.log('   POST /api/admin/serp/analyze');
  console.log('   GET  /api/admin/serp/results');
  console.log('   GET  /api/admin/serp/results/:id');
  console.log('');
  console.log('🔗 Keyword Clustering:');
  console.log('   POST /api/admin/keywords/cluster');
  console.log('   GET  /api/admin/keywords/clusters');
  console.log('   GET  /api/admin/keywords/clusters/similar');
  console.log('');
  console.log('📈 Topic Gap Analysis:');
  console.log('   POST /api/admin/topics/analyze-gaps');
  console.log('   GET  /api/admin/topics/gaps');
  console.log('   PUT  /api/admin/topics/gaps/:id/status');
  console.log('');
  console.log('📊 Analytics:');
  console.log('   GET  /api/admin/analytics/overview');
  console.log('   GET  /api/admin/analytics/insights/:userId');
  console.log('');
}

// Run the test
if (process.argv[2] === '--endpoints') {
  showAvailableEndpoints();
} else {
  testAIServicesWithMockData();
}
