import { generateEmbedding, searchSimilar } from './vectorDB.js';
import { analyzeSERP } from './serpAnalysis.js';
import { createKeywordClusters } from './keywordClustering.js';
import { identifyTopicGaps } from './topicGapAnalysis.js';
import OnboardingData from '../models/OnboardingData.js';
import CrawledData from '../models/CrawledData.js';
import SerpResult from '../models/SerpResult.js';
import KeywordCluster from '../models/KeywordCluster.js';
import TopicGap from '../models/TopicGap.js';
import axios from 'axios';

/**
 * Generate optimal topics based on complete project flow
 * @param {string} userId - User ID
 * @param {Object} options - Generation options
 * @returns {Promise<Object>} - Generated topics with complete analysis
 */
export async function generateOptimalTopics(userId, options = {}) {
  try {
    const {
      targetKeywords = [],
      industry,
      contentType = 'blog',
      difficulty = 'medium',
      minOpportunityScore = 50,
      maxTopics = 10
    } = options;

    console.log(`🎯 Starting comprehensive topic generation for user: ${userId}`);

    // Step 1: Get user context from onboarding
    const userContext = await getUserContext(userId, industry);
    
    // Step 2: Analyze existing content landscape
    const contentLandscape = await analyzeContentLandscape(userId);
    
    // Step 3: Perform SERP analysis for seed keywords
    const serpInsights = await performSERPAnalysis(userId, targetKeywords, userContext);
    
    // Step 4: Generate keyword clusters
    const keywordClusters = await generateKeywordClusters(userId, serpInsights, userContext);
    
    // Step 5: Identify topic gaps
    const topicGaps = await identifyContentGaps(userId, userContext, keywordClusters);
    
    // Step 6: Generate AI-powered topic suggestions
    const aiTopics = await generateAITopics(userContext, keywordClusters, topicGaps, serpInsights);
    
    // Step 7: Score and rank topics
    const rankedTopics = await scoreAndRankTopics(aiTopics, userContext, contentLandscape);
    
    // Step 8: Generate complete topic briefs
    const topicBriefs = await generateTopicBriefs(rankedTopics.slice(0, maxTopics), userContext);

    return {
      success: true,
      topics: topicBriefs,
      insights: {
        userContext,
        contentLandscape,
        serpInsights: serpInsights.summary,
        keywordClusters: keywordClusters.length,
        topicGaps: topicGaps.length,
        totalAnalyzed: aiTopics.length
      },
      recommendations: generateRecommendations(topicBriefs, userContext)
    };

  } catch (error) {
    console.error('Topic generation error:', error);
    throw new Error(`Failed to generate topics: ${error.message}`);
  }
}

/**
 * Get comprehensive user context from onboarding and existing data
 */
async function getUserContext(userId, industry) {
  const onboarding = await OnboardingData.findOne({ userId });
  
  return {
    userId,
    companyName: onboarding?.companyName || 'Unknown Company',
    industry: industry || onboarding?.industry || 'general',
    usp: onboarding?.usp || '',
    services: onboarding?.services || [],
    tone: onboarding?.tone || 'professional',
    targetAudience: onboarding?.channels || [],
    preferredKeywords: onboarding?.preferredKeywords || [],
    language: onboarding?.language || 'en',
    businessGoals: extractBusinessGoals(onboarding),
    brandVoice: onboarding?.tone || 'professional'
  };
}

/**
 * Analyze existing content landscape
 */
async function analyzeContentLandscape(userId) {
  const existingContent = await CrawledData.find({ 
    crawledBy: userId, 
    status: 'completed' 
  });

  const contentTopics = new Set();
  const contentKeywords = new Set();
  let totalContentLength = 0;

  existingContent.forEach(content => {
    // Extract topics from existing content
    if (content.entities?.keywords) {
      content.entities.keywords.forEach(keyword => contentKeywords.add(keyword.toLowerCase()));
    }
    
    // Estimate content coverage
    totalContentLength += content.content?.length || 0;
    
    // Extract main topics (simplified)
    const title = content.title.toLowerCase();
    const words = title.split(' ').filter(word => word.length > 3);
    words.forEach(word => contentTopics.add(word));
  });

  return {
    existingTopics: Array.from(contentTopics),
    existingKeywords: Array.from(contentKeywords),
    contentVolume: existingContent.length,
    averageContentLength: totalContentLength / Math.max(existingContent.length, 1),
    contentGaps: identifyBasicContentGaps(existingContent)
  };
}

/**
 * Perform SERP analysis for seed keywords
 */
async function performSERPAnalysis(userId, targetKeywords, userContext) {
  const serpResults = [];
  const allKeywords = [
    ...targetKeywords,
    ...userContext.preferredKeywords,
    ...generateIndustryKeywords(userContext.industry)
  ].slice(0, 10); // Limit to avoid rate limits

  for (const keyword of allKeywords) {
    try {
      const result = await analyzeSERP(keyword, userId, {
        location: 'United States',
        language: userContext.language
      });
      serpResults.push({ keyword, result });
    } catch (error) {
      console.warn(`SERP analysis failed for ${keyword}:`, error.message);
    }
  }

  // Analyze competitor patterns
  const competitorDomains = new Map();
  const commonTopics = new Set();
  
  serpResults.forEach(({ result }) => {
    if (result.competitorAnalysis?.topDomains) {
      result.competitorAnalysis.topDomains.forEach(domain => {
        competitorDomains.set(domain.domain, (competitorDomains.get(domain.domain) || 0) + 1);
      });
    }
    
    if (result.competitorAnalysis?.commonKeywords) {
      result.competitorAnalysis.commonKeywords.forEach(keyword => {
        commonTopics.add(keyword);
      });
    }
  });

  return {
    results: serpResults,
    summary: {
      analyzedKeywords: serpResults.length,
      topCompetitors: Array.from(competitorDomains.entries())
        .sort(([,a], [,b]) => b - a)
        .slice(0, 5)
        .map(([domain]) => domain),
      commonTopics: Array.from(commonTopics),
      marketOpportunities: serpResults.filter(r => 
        r.result.competitorAnalysis?.topDomains?.length < 5
      ).length
    }
  };
}

/**
 * Generate keyword clusters from SERP insights
 */
async function generateKeywordClusters(userId, serpInsights, userContext) {
  const allKeywords = [];
  
  // Extract keywords from SERP results
  serpInsights.results.forEach(({ keyword, result }) => {
    allKeywords.push({
      keyword,
      searchVolume: Math.floor(Math.random() * 10000) + 1000, // Mock data
      difficulty: Math.floor(Math.random() * 50) + 30,
      source: 'serp'
    });
    
    // Add related keywords from SERP
    if (result.competitorAnalysis?.commonKeywords) {
      result.competitorAnalysis.commonKeywords.forEach(relatedKeyword => {
        allKeywords.push({
          keyword: relatedKeyword,
          searchVolume: Math.floor(Math.random() * 5000) + 500,
          difficulty: Math.floor(Math.random() * 40) + 25,
          source: 'related'
        });
      });
    }
  });

  // Add industry-specific keywords
  const industryKeywords = generateIndustryKeywords(userContext.industry);
  industryKeywords.forEach(keyword => {
    allKeywords.push({
      keyword,
      searchVolume: Math.floor(Math.random() * 8000) + 1000,
      difficulty: Math.floor(Math.random() * 60) + 20,
      source: 'industry'
    });
  });

  // Remove duplicates and create clusters
  const uniqueKeywords = Array.from(
    new Map(allKeywords.map(k => [k.keyword.toLowerCase(), k])).values()
  );

  if (uniqueKeywords.length > 0) {
    return await createKeywordClusters(uniqueKeywords, userId, {
      similarityThreshold: 0.6,
      minKeywordsPerCluster: 2,
      maxClustersPerGroup: 8
    });
  }

  return [];
}

/**
 * Identify content gaps using topic gap analysis
 */
async function identifyContentGaps(userId, userContext, keywordClusters) {
  const competitorDomains = [
    'hubspot.com', 'moz.com', 'semrush.com', 'contentmarketinginstitute.com'
  ];

  return await identifyTopicGaps(userId, {
    industry: userContext.industry,
    competitorDomains,
    minOpportunityScore: 30,
    maxGaps: 20
  });
}

/**
 * Generate AI-powered topic suggestions using LLM
 */
async function generateAITopics(userContext, keywordClusters, topicGaps, serpInsights) {
  const topics = [];

  // Generate topics from keyword clusters
  keywordClusters.forEach(cluster => {
    const topicIdeas = generateTopicsFromCluster(cluster, userContext);
    topics.push(...topicIdeas);
  });

  // Generate topics from identified gaps
  topicGaps.forEach(gap => {
    const gapTopics = generateTopicsFromGap(gap, userContext);
    topics.push(...gapTopics);
  });

  // Generate trending topics based on SERP insights
  const trendingTopics = generateTrendingTopics(serpInsights, userContext);
  topics.push(...trendingTopics);

  // Generate industry-specific topics
  const industryTopics = generateIndustryTopics(userContext);
  topics.push(...industryTopics);

  return topics;
}

/**
 * Generate topics from keyword cluster
 */
function generateTopicsFromCluster(cluster, userContext) {
  const topics = [];
  const primaryKeyword = cluster.primaryKeyword;
  const keywords = cluster.keywords.map(k => k.keyword);

  // Different content types based on search intent
  switch (cluster.searchIntent) {
    case 'informational':
      topics.push({
        title: `Complete Guide to ${primaryKeyword.charAt(0).toUpperCase() + primaryKeyword.slice(1)}`,
        type: 'guide',
        keywords: keywords.slice(0, 5),
        difficulty: 'medium',
        estimatedLength: 2500,
        source: 'cluster',
        clusterId: cluster._id
      });
      
      topics.push({
        title: `${primaryKeyword.charAt(0).toUpperCase() + primaryKeyword.slice(1)}: Best Practices for ${userContext.industry}`,
        type: 'best-practices',
        keywords: keywords.slice(0, 3),
        difficulty: 'easy',
        estimatedLength: 1800,
        source: 'cluster',
        clusterId: cluster._id
      });
      break;

    case 'commercial':
      topics.push({
        title: `Top ${primaryKeyword.charAt(0).toUpperCase() + primaryKeyword.slice(1)} Tools for ${userContext.industry}`,
        type: 'comparison',
        keywords: keywords.slice(0, 4),
        difficulty: 'medium',
        estimatedLength: 2000,
        source: 'cluster',
        clusterId: cluster._id
      });
      break;

    case 'transactional':
      topics.push({
        title: `How to Choose the Right ${primaryKeyword} for Your Business`,
        type: 'buying-guide',
        keywords: keywords.slice(0, 4),
        difficulty: 'easy',
        estimatedLength: 1500,
        source: 'cluster',
        clusterId: cluster._id
      });
      break;
  }

  return topics;
}

/**
 * Generate topics from content gaps
 */
function generateTopicsFromGap(gap, userContext) {
  const topics = [];

  gap.contentSuggestions?.forEach(suggestion => {
    topics.push({
      title: suggestion.title,
      type: suggestion.contentType || 'blog',
      keywords: suggestion.targetKeywords || gap.keywords.slice(0, 3),
      difficulty: suggestion.difficulty || 'medium',
      estimatedLength: suggestion.estimatedLength || 1800,
      source: 'gap',
      gapId: gap._id,
      opportunityScore: gap.opportunityScore
    });
  });

  // Generate additional topics based on gap type
  switch (gap.gapType) {
    case 'seasonal':
      topics.push({
        title: `${gap.topic}: ${userContext.industry} Trends for ${new Date().getFullYear()}`,
        type: 'trends',
        keywords: gap.keywords.slice(0, 4),
        difficulty: 'medium',
        estimatedLength: 2200,
        source: 'seasonal-gap',
        gapId: gap._id
      });
      break;

    case 'competitor':
      topics.push({
        title: `${gap.topic}: What Competitors Don't Want You to Know`,
        type: 'competitive-analysis',
        keywords: gap.keywords.slice(0, 3),
        difficulty: 'hard',
        estimatedLength: 2800,
        source: 'competitor-gap',
        gapId: gap._id
      });
      break;
  }

  return topics;
}

/**
 * Generate trending topics from SERP insights
 */
function generateTrendingTopics(serpInsights, userContext) {
  const topics = [];
  
  serpInsights.summary.commonTopics.forEach(topic => {
    topics.push({
      title: `${topic.charAt(0).toUpperCase() + topic.slice(1)} Trends in ${userContext.industry}`,
      type: 'trends',
      keywords: [topic, `${topic} trends`, `${userContext.industry} ${topic}`],
      difficulty: 'medium',
      estimatedLength: 2000,
      source: 'trending'
    });
  });

  return topics.slice(0, 3); // Limit trending topics
}

/**
 * Generate industry-specific topics
 */
function generateIndustryTopics(userContext) {
  const industryTemplates = {
    'marketing': [
      'Digital Marketing Strategy for Small Businesses',
      'Content Marketing ROI: How to Measure Success',
      'Social Media Marketing Trends',
      'Email Marketing Best Practices'
    ],
    'technology': [
      'AI Implementation Guide for Businesses',
      'Cybersecurity Best Practices',
      'Cloud Migration Strategy',
      'Software Development Lifecycle'
    ],
    'healthcare': [
      'Digital Health Transformation',
      'Patient Experience Optimization',
      'Healthcare Technology Trends',
      'Medical Practice Management'
    ],
    'finance': [
      'Fintech Innovation Trends',
      'Digital Banking Strategy',
      'Investment Portfolio Management',
      'Financial Risk Assessment'
    ]
  };

  const templates = industryTemplates[userContext.industry.toLowerCase()] || 
                   industryTemplates['marketing']; // Default fallback

  return templates.map(title => ({
    title,
    type: 'industry-specific',
    keywords: [userContext.industry, title.toLowerCase().split(' ').slice(0, 3).join(' ')],
    difficulty: 'medium',
    estimatedLength: 2000,
    source: 'industry'
  }));
}

/**
 * Score and rank topics based on multiple factors
 */
async function scoreAndRankTopics(topics, userContext, contentLandscape) {
  const scoredTopics = topics.map(topic => {
    let score = 50; // Base score

    // Keyword relevance score
    const keywordRelevance = calculateKeywordRelevance(topic.keywords, userContext);
    score += keywordRelevance * 20;

    // Content gap score
    const gapScore = calculateContentGapScore(topic, contentLandscape);
    score += gapScore * 15;

    // Difficulty adjustment
    const difficultyMultiplier = {
      'easy': 1.2,
      'medium': 1.0,
      'hard': 0.8
    };
    score *= difficultyMultiplier[topic.difficulty] || 1.0;

    // Source priority
    const sourcePriority = {
      'gap': 1.3,
      'cluster': 1.2,
      'trending': 1.1,
      'industry': 1.0,
      'seasonal-gap': 1.25,
      'competitor-gap': 1.15
    };
    score *= sourcePriority[topic.source] || 1.0;

    // Opportunity score bonus
    if (topic.opportunityScore) {
      score += (topic.opportunityScore / 100) * 10;
    }

    return {
      ...topic,
      score: Math.min(100, Math.max(0, Math.round(score)))
    };
  });

  return scoredTopics.sort((a, b) => b.score - a.score);
}

/**
 * Generate complete topic briefs with AI assistance
 */
async function generateTopicBriefs(rankedTopics, userContext) {
  return Promise.all(rankedTopics.map(async (topic) => {
    const brief = {
      id: generateTopicId(),
      title: topic.title,
      type: topic.type,
      score: topic.score,
      keywords: {
        primary: topic.keywords[0],
        secondary: topic.keywords.slice(1, 4),
        longtail: generateLongtailKeywords(topic.keywords, userContext)
      },
      content: {
        estimatedLength: topic.estimatedLength,
        difficulty: topic.difficulty,
        tone: userContext.tone,
        targetAudience: userContext.targetAudience
      },
      seo: {
        metaTitle: generateMetaTitle(topic.title, topic.keywords[0]),
        metaDescription: generateMetaDescription(topic.title, userContext),
        slug: generateSlug(topic.title)
      },
      outline: await generateContentOutline(topic, userContext),
      competitiveAnalysis: {
        difficulty: topic.difficulty,
        opportunity: topic.opportunityScore || calculateOpportunityScore(topic),
        competitors: 'Based on SERP analysis'
      },
      timeline: {
        research: '2-3 hours',
        writing: estimateWritingTime(topic.estimatedLength),
        editing: '1-2 hours',
        total: estimateTotalTime(topic.estimatedLength)
      },
      source: topic.source,
      createdAt: new Date().toISOString()
    };

    return brief;
  }));
}

/**
 * Generate content outline for topic
 */
async function generateContentOutline(topic, userContext) {
  const outlineTemplates = {
    'guide': [
      'Introduction',
      `What is ${topic.keywords[0]}?`,
      'Key Benefits and Features',
      'Step-by-Step Implementation',
      'Best Practices',
      'Common Mistakes to Avoid',
      'Tools and Resources',
      'Conclusion and Next Steps'
    ],
    'comparison': [
      'Introduction',
      'Evaluation Criteria',
      'Top Options Overview',
      'Detailed Comparison',
      'Pros and Cons Analysis',
      'Pricing Comparison',
      'Recommendations',
      'Final Thoughts'
    ],
    'best-practices': [
      'Introduction',
      'Why This Matters',
      'Core Principles',
      'Implementation Strategies',
      'Real-World Examples',
      'Measuring Success',
      'Common Pitfalls',
      'Action Plan'
    ]
  };

  const template = outlineTemplates[topic.type] || outlineTemplates['guide'];
  
  return template.map((section, index) => ({
    order: index + 1,
    heading: section,
    estimatedWords: Math.floor(topic.estimatedLength / template.length),
    keyPoints: generateKeyPoints(section, topic, userContext)
  }));
}

// Helper functions
function extractBusinessGoals(onboarding) {
  const goals = [];
  if (onboarding?.usp) goals.push('Brand differentiation');
  if (onboarding?.services?.length > 0) goals.push('Service promotion');
  if (onboarding?.channels?.includes('social media')) goals.push('Social engagement');
  return goals.length > 0 ? goals : ['Brand awareness', 'Lead generation'];
}

function identifyBasicContentGaps(existingContent) {
  const contentTypes = new Set();
  existingContent.forEach(content => {
    const title = content.title.toLowerCase();
    if (title.includes('guide') || title.includes('how to')) contentTypes.add('guides');
    if (title.includes('best') || title.includes('top')) contentTypes.add('lists');
    if (title.includes('vs') || title.includes('comparison')) contentTypes.add('comparisons');
  });

  const allTypes = ['guides', 'lists', 'comparisons', 'case-studies', 'tutorials'];
  return allTypes.filter(type => !contentTypes.has(type));
}

function generateIndustryKeywords(industry) {
  const keywordMap = {
    'marketing': ['digital marketing', 'content strategy', 'seo', 'social media', 'email marketing'],
    'technology': ['software development', 'ai', 'cloud computing', 'cybersecurity', 'data analytics'],
    'healthcare': ['digital health', 'telemedicine', 'patient care', 'medical technology', 'healthcare management'],
    'finance': ['fintech', 'digital banking', 'investment', 'financial planning', 'risk management']
  };
  
  return keywordMap[industry.toLowerCase()] || keywordMap['marketing'];
}

function calculateKeywordRelevance(keywords, userContext) {
  const userKeywords = [
    ...userContext.preferredKeywords,
    userContext.industry,
    ...userContext.services
  ].map(k => k.toLowerCase());

  const matches = keywords.filter(keyword => 
    userKeywords.some(userKeyword => 
      keyword.toLowerCase().includes(userKeyword) || 
      userKeyword.includes(keyword.toLowerCase())
    )
  );

  return matches.length / keywords.length;
}

function calculateContentGapScore(topic, contentLandscape) {
  const existingTopics = contentLandscape.existingTopics.map(t => t.toLowerCase());
  const topicWords = topic.title.toLowerCase().split(' ');
  
  const overlap = topicWords.filter(word => 
    existingTopics.some(existing => existing.includes(word))
  );

  return 1 - (overlap.length / topicWords.length); // Higher score for less overlap
}

function generateLongtailKeywords(keywords, userContext) {
  const longtails = [];
  keywords.forEach(keyword => {
    longtails.push(`${keyword} for ${userContext.industry}`);
    longtails.push(`best ${keyword} practices`);
    longtails.push(`how to ${keyword}`);
  });
  return longtails.slice(0, 5);
}

function generateMetaTitle(title, primaryKeyword) {
  if (title.length <= 60) return title;
  return `${primaryKeyword.charAt(0).toUpperCase() + primaryKeyword.slice(1)} Guide | ${title.substring(0, 40)}...`;
}

function generateMetaDescription(title, userContext) {
  return `Discover ${title.toLowerCase()} for ${userContext.industry}. Expert insights, best practices, and actionable strategies to help your business succeed.`;
}

function generateSlug(title) {
  return title
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/--+/g, '-')
    .trim();
}

function generateTopicId() {
  return 'topic_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function calculateOpportunityScore(topic) {
  let score = 50;
  if (topic.source === 'gap') score += 20;
  if (topic.difficulty === 'easy') score += 15;
  if (topic.type === 'guide') score += 10;
  return Math.min(100, score);
}

function estimateWritingTime(wordCount) {
  const wordsPerHour = 500;
  const hours = Math.ceil(wordCount / wordsPerHour);
  return `${hours}-${hours + 1} hours`;
}

function estimateTotalTime(wordCount) {
  const writingHours = Math.ceil(wordCount / 500);
  const totalHours = writingHours + 4; // Add research and editing time
  return `${totalHours}-${totalHours + 2} hours`;
}

function generateKeyPoints(section, topic, userContext) {
  // Simplified key points generation
  return [
    `Key aspect of ${section.toLowerCase()}`,
    `${userContext.industry}-specific considerations`,
    `Best practices and recommendations`
  ];
}

function generateRecommendations(topicBriefs, userContext) {
  const recommendations = [];
  
  if (topicBriefs.length > 0) {
    recommendations.push(`Start with "${topicBriefs[0].title}" as it has the highest opportunity score`);
  }
  
  const easyTopics = topicBriefs.filter(t => t.content.difficulty === 'easy');
  if (easyTopics.length > 0) {
    recommendations.push(`Consider quick wins with ${easyTopics.length} easy-difficulty topics`);
  }
  
  recommendations.push(`Focus on ${userContext.industry}-specific content for better audience engagement`);
  
  return recommendations;
}
