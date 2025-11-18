#!/usr/bin/env node

/**
 * Connection Diagnostic Script
 * Tests server connectivity and configuration
 */

import axios from 'axios';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const API_URL = `http://localhost:${process.env.PORT || 5001}`;
const MONGODB_URI = process.env.MONGODB_URI;

console.log('🔍 Blog Speed Connection Diagnostic\n');
console.log('=' .repeat(50));

// Test 1: Check environment variables
console.log('\n1️⃣  Environment Variables:');
console.log(`   PORT: ${process.env.PORT || 5001}`);
console.log(`   NODE_ENV: ${process.env.NODE_ENV}`);
console.log(`   MongoDB: ${MONGODB_URI ? '✅ Configured' : '❌ Missing'}`);
console.log(`   OpenAI Key: ${process.env.OPENAI_API_KEY ? '✅ Configured' : '❌ Missing'}`);
console.log(`   SERP API Key: ${process.env.SERPAPI_KEY ? '✅ Configured' : '❌ Missing'}`);
console.log(`   JWT Secret: ${process.env.JWT_SECRET ? '✅ Configured' : '❌ Missing'}`);

// Test 2: Check server connectivity
console.log('\n2️⃣  Server Connectivity:');
try {
  const response = await axios.get(`${API_URL}/health`, { timeout: 5000 });
  console.log(`   ✅ Server is running on ${API_URL}`);
  console.log(`   Response: ${JSON.stringify(response.data)}`);
} catch (error) {
  console.log(`   ❌ Cannot connect to server at ${API_URL}`);
  console.log(`   Error: ${error.message}`);
  console.log(`   Make sure server is running: npm start`);
}

// Test 3: Check MongoDB connection
console.log('\n3️⃣  MongoDB Connection:');
try {
  await mongoose.connect(MONGODB_URI, {
    serverSelectionTimeoutMS: 5000,
  });
  console.log(`   ✅ MongoDB connected successfully`);
  console.log(`   Database: ${mongoose.connection.db.name}`);
  await mongoose.disconnect();
} catch (error) {
  console.log(`   ❌ MongoDB connection failed`);
  console.log(`   Error: ${error.message}`);
  console.log(`   Check MONGODB_URI in .env`);
}

// Test 4: Check API endpoints
console.log('\n4️⃣  API Endpoints:');
const endpoints = [
  { method: 'GET', path: '/api/health', name: 'Health Check' },
  { method: 'POST', path: '/api/auth/signup', name: 'Signup' },
  { method: 'POST', path: '/api/workflow/serp-analysis', name: 'SERP Analysis' },
];

for (const endpoint of endpoints) {
  try {
    if (endpoint.method === 'GET') {
      await axios.get(`${API_URL}${endpoint.path}`, { timeout: 3000 });
    } else {
      await axios.post(`${API_URL}${endpoint.path}`, {}, { timeout: 3000 });
    }
    console.log(`   ✅ ${endpoint.name} (${endpoint.method} ${endpoint.path})`);
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      console.log(`   ❌ ${endpoint.name} - Server not running`);
    } else if (error.response?.status === 401) {
      console.log(`   ✅ ${endpoint.name} - Endpoint exists (auth required)`);
    } else {
      console.log(`   ⚠️  ${endpoint.name} - ${error.message}`);
    }
  }
}

// Test 5: Check CORS
console.log('\n5️⃣  CORS Configuration:');
const clientUrls = (process.env.CLIENT_URL || '').split(',');
console.log(`   Allowed Origins: ${clientUrls.length > 0 ? '✅' : '❌'}`);
clientUrls.forEach(url => {
  console.log(`   - ${url.trim()}`);
});

// Test 6: Check API Keys
console.log('\n6️⃣  API Keys Status:');
console.log(`   OpenAI: ${process.env.OPENAI_API_KEY ? '✅ Set' : '❌ Missing'}`);
console.log(`   SerpAPI: ${process.env.SERPAPI_KEY ? '✅ Set' : '❌ Missing'}`);
console.log(`   Pinecone: ${process.env.PINECONE_API_KEY ? '✅ Set' : '❌ Missing'}`);

console.log('\n' + '='.repeat(50));
console.log('\n📋 Summary:');
console.log('   1. Ensure server is running: npm start');
console.log('   2. Check all environment variables are set');
console.log('   3. Verify MongoDB connection');
console.log('   4. Check API keys are valid');
console.log('   5. Verify CORS allows client origin');

console.log('\n✅ Diagnostic complete!\n');
