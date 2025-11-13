import { getJson } from 'serpapi';
import SerpResult from '../models/SerpResult.js';
import { generateEmbedding, processAndStore } from './vectorDB.js';
import { extractEntities } from './ner.js';

/**
 * Analyze SERP results for a given keyword
 * @param {string} keyword - The keyword to analyze
 * @param {string} userId - User ID
 * @param {Object} options - Search options
 * @returns {Promise<Object>} - Analysis results
 */
export async function analyzeSERP(keyword, userId, options = {}) {
  try {
    const {
      location = 'United States',
      language = 'en',
      device = 'desktop',
      num = 20, // Number of results to fetch
    } = options;

    console.log(`🔍 Starting SERP analysis for: ${keyword}`);

    // Check if we already have recent data for this keyword
    const existingResult = await SerpResult.findOne({
      keyword,
      userId,
      createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }, // 24 hours
    });

    if (existingResult && existingResult.status === 'completed') {
      console.log(`📋 Using cached SERP data for: ${keyword}`);
      return existingResult;
    }

    // Create new SERP result record
    const serpResult = await SerpResult.create({
      keyword,
      userId,
      location,
      language,
      status: 'pending',
    });

    // Perform SERP analysis in background
    performSERPAnalysis(serpResult._id, keyword, { location, language, device, num })
      .catch(error => {
        console.error('Background SERP analysis error:', error);
      });

    return {
      id: serpResult._id,
      keyword,
      status: 'pending',
      message: 'SERP analysis started. Results will be available shortly.',
    };
  } catch (error) {
    console.error('SERP analysis error:', error);
    throw new Error(`Failed to start SERP analysis: ${error.message}`);
  }
}

/**
 * Perform SERP analysis in background
 */
async function performSERPAnalysis(resultId, keyword, options) {
  try {
    await SerpResult.findByIdAndUpdate(resultId, { status: 'processing' });

    let serpData;
    
    // Try to get real SERP data if API key is available
    if (process.env.SERPAPI_KEY) {
      serpData = await getRealSERPData(keyword, options);
    } else {
      console.warn('⚠️  SerpApi key not found. Using mock SERP data.');
      serpData = generateMockSERPData(keyword);
    }

    // Analyze competitor data
    const competitorAnalysis = await analyzeCompetitors(serpData.organic_results || []);

    // Extract entities from SERP results
    const allText = serpData.organic_results
      ?.map(result => `${result.title} ${result.snippet}`)
      .join(' ') || '';
    
    const entities = extractEntities(allText);

    // Process related questions
    const relatedQuestions = serpData.related_questions?.map(q => ({
      question: q.question,
      snippet: q.snippet,
      title: q.title,
      link: q.link,
    })) || [];

    // Store embeddings for semantic analysis
    const textToEmbed = `${keyword} ${allText}`;
    const vectorResult = await processAndStore(
      `serp_${resultId}`,
      textToEmbed,
      {
        type: 'serp_analysis',
        keyword,
        userId: resultId.toString(),
      }
    );

    // Update the result with analyzed data
    await SerpResult.findByIdAndUpdate(resultId, {
      results: serpData.organic_results?.map((result, index) => ({
        position: index + 1,
        title: result.title,
        link: result.link,
        snippet: result.snippet,
        domain: extractDomain(result.link),
        displayedLink: result.displayed_link,
        date: result.date,
      })) || [],
      relatedQuestions,
      searchMetadata: {
        totalResults: serpData.search_information?.total_results,
        timeTaken: serpData.search_information?.time_taken_displayed,
        searchId: serpData.search_metadata?.id,
      },
      competitorAnalysis,
      status: 'completed',
    });

    console.log(`✅ SERP analysis completed for: ${keyword}`);
  } catch (error) {
    console.error(`❌ SERP analysis failed for ${keyword}:`, error);
    
    await SerpResult.findByIdAndUpdate(resultId, {
      status: 'failed',
      error: error.message,
    });
  }
}

/**
 * Get real SERP data using SerpApi
 */
async function getRealSERPData(keyword, options) {
  return new Promise((resolve, reject) => {
    getJson({
      engine: "google",
      q: keyword,
      location: options.location,
      hl: options.language,
      gl: "us",
      device: options.device,
      num: options.num,
      api_key: process.env.SERPAPI_KEY
    }, (json) => {
      if (json.error) {
        reject(new Error(json.error));
      } else {
        resolve(json);
      }
    });
  });
}

/**
 * Generate mock SERP data for development
 */
function generateMockSERPData(keyword) {
  const domains = [
    'wikipedia.org', 'medium.com', 'forbes.com', 'techcrunch.com',
    'hubspot.com', 'moz.com', 'searchengineland.com', 'semrush.com',
    'ahrefs.com', 'backlinko.com'
  ];

  const organic_results = Array.from({ length: 10 }, (_, i) => ({
    position: i + 1,
    title: `${keyword} - Complete Guide ${i + 1}`,
    link: `https://${domains[i % domains.length]}/article-${i + 1}`,
    snippet: `Learn everything about ${keyword}. This comprehensive guide covers all aspects of ${keyword} including best practices, tips, and strategies.`,
    displayed_link: `${domains[i % domains.length]} › article-${i + 1}`,
    date: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  }));

  const related_questions = [
    {
      question: `What is ${keyword}?`,
      snippet: `${keyword} is a important concept that...`,
      title: `Understanding ${keyword}`,
      link: `https://example.com/what-is-${keyword.replace(/\s+/g, '-')}`,
    },
    {
      question: `How to use ${keyword}?`,
      snippet: `To use ${keyword} effectively, you should...`,
      title: `${keyword} Best Practices`,
      link: `https://example.com/how-to-use-${keyword.replace(/\s+/g, '-')}`,
    },
  ];

  return {
    organic_results,
    related_questions,
    search_information: {
      total_results: "About 1,234,567 results",
      time_taken_displayed: 0.45,
    },
    search_metadata: {
      id: `mock_${Date.now()}`,
    },
  };
}

/**
 * Analyze competitor data from SERP results
 */
async function analyzeCompetitors(results) {
  const domainCounts = {};
  const allDomains = [];
  let totalContentLength = 0;
  const commonKeywords = new Set();

  results.forEach((result, index) => {
    const domain = extractDomain(result.link);
    if (domain) {
      allDomains.push(domain);
      if (!domainCounts[domain]) {
        domainCounts[domain] = { count: 0, positions: [] };
      }
      domainCounts[domain].count++;
      domainCounts[domain].positions.push(index + 1);
      
      // Estimate content length from snippet
      totalContentLength += (result.snippet?.length || 0) * 10; // Rough estimate
      
      // Extract keywords from title and snippet
      const text = `${result.title} ${result.snippet}`.toLowerCase();
      const words = text.match(/\b\w{4,}\b/g) || [];
      words.forEach(word => commonKeywords.add(word));
    }
  });

  const topDomains = Object.entries(domainCounts)
    .map(([domain, data]) => ({ domain, ...data }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  return {
    topDomains,
    averageContentLength: Math.round(totalContentLength / results.length),
    commonKeywords: Array.from(commonKeywords).slice(0, 20),
  };
}

/**
 * Extract domain from URL
 */
function extractDomain(url) {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname.replace('www.', '');
  } catch {
    return null;
  }
}

/**
 * Get SERP analysis results
 */
export async function getSERPResults(userId, options = {}) {
  try {
    const { keyword, status, limit = 20, page = 1 } = options;
    
    const query = { userId };
    if (keyword) {
      query.keyword = { $regex: keyword, $options: 'i' };
    }
    if (status) {
      query.status = status;
    }

    const results = await SerpResult.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await SerpResult.countDocuments(query);

    return {
      results,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
      },
    };
  } catch (error) {
    throw new Error(`Failed to get SERP results: ${error.message}`);
  }
}

/**
 * Get detailed SERP analysis by ID
 */
export async function getSERPAnalysisById(id, userId) {
  try {
    const result = await SerpResult.findOne({ _id: id, userId });
    if (!result) {
      throw new Error('SERP analysis not found');
    }
    return result;
  } catch (error) {
    throw new Error(`Failed to get SERP analysis: ${error.message}`);
  }
}
