import axios from 'axios';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001').replace(/\/$/, '');

const apiClient = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  withCredentials: false,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Onboarding - Crawl & Collect
export const crawlAndCollect = async (data) => {
  return apiClient.post('/workflow/crawl-collect', {
    websiteUrl: data.websiteUrl,
    socialLinks: data.socialLinks,
    materials: data.materials
  });
};

// Onboarding - Text Input
export const normalizeAndLinkSources = async (data) => {
  return apiClient.post('/workflow/normalize-sources', {
    companyInfo: data.companyInfo,
    targetAudience: data.targetAudience,
    usp: data.usp
  });
};

// SERP Analysis
export const performSerpAnalysis = async (keywords) => {
  return apiClient.post('/workflow/serp-analysis', {
    keywords: Array.isArray(keywords) ? keywords : [keywords]
  });
};

// Keyword Clustering
export const clusterKeywords = async (keywords, serpData) => {
  return apiClient.post('/workflow/keyword-clustering', {
    keywords,
    serpData
  });
};

// Topic Gap Identification
export const identifyTopicGaps = async (clusters, serpData) => {
  return apiClient.post('/workflow/topic-gaps', {
    clusters,
    serpData
  });
};

// Generate Topics
export const generateTopics = async (data) => {
  return apiClient.post('/workflow/generate-topics', {
    selectedTopic: data.selectedTopic,
    gaps: data.gaps,
    clusters: data.clusters,
    preferences: data.preferences
  });
};

// Get Resources & Prompt
export const getResourcesAndPrompt = async (topicId) => {
  return apiClient.get(`/workflow/resources/${topicId}`);
};

// Generate Content with LLM
export const generateContent = async (data) => {
  return apiClient.post('/workflow/generate-content', {
    topicId: data.topicId,
    prompt: data.prompt,
    resources: data.resources,
    preferences: data.preferences
  });
};

// Create Source Map
export const createSourceMap = async (content, sources) => {
  return apiClient.post('/workflow/source-map', {
    content,
    sources
  });
};

// Get Top-K Results
export const getTopKResults = async (topicId, k = 5) => {
  return apiClient.get(`/workflow/top-k/${topicId}?k=${k}`);
};

// Monitor & Feedback
export const submitFeedback = async (contentId, feedback) => {
  return apiClient.post('/workflow/feedback', {
    contentId,
    feedback,
    timestamp: new Date().toISOString()
  });
};

// Publish Blog
export const publishBlog = async (contentId, blogData) => {
  return apiClient.post('/workflow/publish', {
    contentId,
    ...blogData
  });
};

// Get Workflow Status
export const getWorkflowStatus = async () => {
  return apiClient.get('/workflow/status');
};

// Get Workflow History
export const getWorkflowHistory = async (limit = 20) => {
  return apiClient.get(`/workflow/history?limit=${limit}`);
};

export default apiClient;
