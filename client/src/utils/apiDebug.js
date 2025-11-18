/**
 * API Debug Utility
 * Use this to test server connection and API endpoints
 */

import axios from 'axios';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001').replace(/\/$/, '');

// Create debug API client
const debugApiClient = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  withCredentials: false,
});

// Add request interceptor
debugApiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  console.log(`[API DEBUG] ${config.method.toUpperCase()} ${config.url}`);
  return config;
});

// Add response interceptor
debugApiClient.interceptors.response.use(
  (response) => {
    console.log(`[API DEBUG] Response:`, response.data);
    return response;
  },
  (error) => {
    console.error(`[API DEBUG] Error:`, error.response?.data || error.message);
    return Promise.reject(error);
  }
);

/**
 * Test server connection
 */
export const testServerConnection = async () => {
  try {
    console.log(`[API DEBUG] Testing connection to: ${API_BASE_URL}`);
    const response = await axios.get(`${API_BASE_URL}/health`, {
      timeout: 5000
    });
    console.log('[API DEBUG] ✅ Server is connected!', response.data);
    return { success: true, data: response.data };
  } catch (error) {
    console.error('[API DEBUG] ❌ Server connection failed:', error.message);
    return { success: false, error: error.message };
  }
};

/**
 * Test SERP Analysis endpoint
 */
export const testSerpAnalysis = async (keywords = ['digital marketing']) => {
  try {
    console.log('[API DEBUG] Testing SERP Analysis with keywords:', keywords);
    const response = await debugApiClient.post('/workflow/serp-analysis', {
      keywords: Array.isArray(keywords) ? keywords : [keywords]
    });
    console.log('[API DEBUG] ✅ SERP Analysis successful!');
    return { success: true, data: response.data };
  } catch (error) {
    console.error('[API DEBUG] ❌ SERP Analysis failed:', error.message);
    return { success: false, error: error.message };
  }
};

/**
 * Test Keyword Clustering endpoint
 */
export const testKeywordClustering = async (keywords = ['digital marketing', 'online marketing', 'internet marketing']) => {
  try {
    console.log('[API DEBUG] Testing Keyword Clustering with keywords:', keywords);
    const response = await debugApiClient.post('/workflow/keyword-clustering', {
      keywords,
      serpData: null
    });
    console.log('[API DEBUG] ✅ Keyword Clustering successful!');
    return { success: true, data: response.data };
  } catch (error) {
    console.error('[API DEBUG] ❌ Keyword Clustering failed:', error.message);
    return { success: false, error: error.message };
  }
};

/**
 * Test Topic Gap Identification endpoint
 */
export const testTopicGaps = async () => {
  try {
    console.log('[API DEBUG] Testing Topic Gap Identification');
    const response = await debugApiClient.post('/workflow/topic-gaps', {
      clusters: [],
      serpData: null
    });
    console.log('[API DEBUG] ✅ Topic Gap Identification successful!');
    return { success: true, data: response.data };
  } catch (error) {
    console.error('[API DEBUG] ❌ Topic Gap Identification failed:', error.message);
    return { success: false, error: error.message };
  }
};

/**
 * Test Generate Topics endpoint
 */
export const testGenerateTopics = async () => {
  try {
    console.log('[API DEBUG] Testing Generate Topics');
    const response = await debugApiClient.post('/workflow/generate-topics', {
      selectedTopic: null,
      gaps: [],
      clusters: [],
      preferences: {}
    });
    console.log('[API DEBUG] ✅ Generate Topics successful!');
    return { success: true, data: response.data };
  } catch (error) {
    console.error('[API DEBUG] ❌ Generate Topics failed:', error.message);
    return { success: false, error: error.message };
  }
};

/**
 * Test Generate Content endpoint
 */
export const testGenerateContent = async (topicId = 'test-topic') => {
  try {
    console.log('[API DEBUG] Testing Generate Content');
    const response = await debugApiClient.post('/workflow/generate-content', {
      topicId,
      prompt: 'Test prompt',
      resources: [],
      preferences: {}
    });
    console.log('[API DEBUG] ✅ Generate Content successful!');
    return { success: true, data: response.data };
  } catch (error) {
    console.error('[API DEBUG] ❌ Generate Content failed:', error.message);
    return { success: false, error: error.message };
  }
};

/**
 * Test Publish Blog endpoint
 */
export const testPublishBlog = async (contentId = 'test-content') => {
  try {
    console.log('[API DEBUG] Testing Publish Blog');
    const response = await debugApiClient.post('/workflow/publish', {
      contentId,
      title: 'Test Blog',
      content: 'Test content'
    });
    console.log('[API DEBUG] ✅ Publish Blog successful!');
    return { success: true, data: response.data };
  } catch (error) {
    console.error('[API DEBUG] ❌ Publish Blog failed:', error.message);
    return { success: false, error: error.message };
  }
};

/**
 * Run all tests
 */
export const runAllTests = async () => {
  console.log('========================================');
  console.log('🧪 Running API Debug Tests');
  console.log('========================================');
  
  const results = {
    serverConnection: await testServerConnection(),
    serpAnalysis: await testSerpAnalysis(),
    keywordClustering: await testKeywordClustering(),
    topicGaps: await testTopicGaps(),
    generateTopics: await testGenerateTopics(),
    generateContent: await testGenerateContent(),
    publishBlog: await testPublishBlog()
  };

  console.log('========================================');
  console.log('📊 Test Results Summary');
  console.log('========================================');
  Object.entries(results).forEach(([test, result]) => {
    const status = result.success ? '✅' : '❌';
    console.log(`${status} ${test}: ${result.success ? 'PASSED' : 'FAILED'}`);
    if (!result.success) {
      console.log(`   Error: ${result.error}`);
    }
  });
  console.log('========================================');

  return results;
};

/**
 * Get API configuration
 */
export const getApiConfig = () => {
  return {
    baseUrl: API_BASE_URL,
    apiUrl: `${API_BASE_URL}/api`,
    hasToken: !!localStorage.getItem('token'),
    token: localStorage.getItem('token') ? 'Present' : 'Missing'
  };
};

/**
 * Log API configuration
 */
export const logApiConfig = () => {
  const config = getApiConfig();
  console.log('========================================');
  console.log('⚙️ API Configuration');
  console.log('========================================');
  console.log(`Base URL: ${config.baseUrl}`);
  console.log(`API URL: ${config.apiUrl}`);
  console.log(`Auth Token: ${config.token}`);
  console.log('========================================');
};

export default debugApiClient;
