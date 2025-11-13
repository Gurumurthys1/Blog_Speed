import TopicGap from '../models/TopicGap.js';
import KeywordCluster from '../models/KeywordCluster.js';
import SerpResult from '../models/SerpResult.js';
import CrawledData from '../models/CrawledData.js';
import OnboardingData from '../models/OnboardingData.js';
import { generateEmbedding, searchSimilar, processAndStore } from './vectorDB.js';
import { extractTopics, extractEntities } from './ner.js';

/**
 * Identify topic gaps for a user based on their content and competitors
 * @param {string} userId - User ID
 * @param {Object} options - Analysis options
 * @returns {Promise<Array>} - Identified topic gaps
 */
export async function identifyTopicGaps(userId, options = {}) {
  try {
    const {
      industry,
      competitorDomains = [],
      minOpportunityScore = 30,
      maxGaps = 50,
    } = options;

    console.log(`🔍 Starting topic gap analysis for user: ${userId}`);

    // Get user's onboarding data for context
    const onboardingData = await OnboardingData.findOne({ userId });
    const userIndustry = industry || onboardingData?.industry || 'general';

    // Get user's existing content
    const userContent = await CrawledData.find({
      crawledBy: userId,
      status: 'completed',
    });

    // Get user's keyword clusters
    const keywordClusters = await KeywordCluster.find({ userId });

    // Get competitor SERP data
    const serpResults = await SerpResult.find({
      userId,
      status: 'completed',
    });

    // Analyze gaps
    const gaps = await analyzeContentGaps(
      userContent,
      keywordClusters,
      serpResults,
      userIndustry,
      competitorDomains
    );

    // Filter and score gaps
    const scoredGaps = await scoreTopicGaps(gaps, userId, userIndustry);
    
    // Save high-value gaps to database
    const savedGaps = await Promise.all(
      scoredGaps
        .filter(gap => gap.opportunityScore >= minOpportunityScore)
        .slice(0, maxGaps)
        .map(async (gap) => {
          // Generate embeddings for the gap
          const gapText = `${gap.topic} ${gap.description} ${gap.keywords.join(' ')}`;
          const vectorResult = await processAndStore(
            `gap_${userId}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            gapText,
            {
              type: 'topic_gap',
              userId,
              topic: gap.topic,
            }
          );

          return await TopicGap.create({
            ...gap,
            embeddings: vectorResult.embedding,
            vectorId: vectorResult.vectorId,
            userId,
          });
        })
    );

    console.log(`✅ Identified ${savedGaps.length} topic gaps`);
    return savedGaps;
  } catch (error) {
    console.error('Topic gap analysis error:', error);
    throw new Error(`Failed to identify topic gaps: ${error.message}`);
  }
}

/**
 * Analyze content gaps between user content and market opportunities
 */
async function analyzeContentGaps(userContent, keywordClusters, serpResults, industry, competitorDomains) {
  const gaps = [];

  // 1. Keyword gaps - keywords competitors rank for but user doesn't
  const keywordGaps = await findKeywordGaps(userContent, serpResults);
  gaps.push(...keywordGaps);

  // 2. Content type gaps - missing content formats
  const contentTypeGaps = await findContentTypeGaps(userContent, serpResults);
  gaps.push(...contentTypeGaps);

  // 3. Seasonal gaps - trending topics user hasn't covered
  const seasonalGaps = await findSeasonalGaps(industry, userContent);
  gaps.push(...seasonalGaps);

  // 4. Competitor gaps - topics competitors cover but user doesn't
  const competitorGaps = await findCompetitorGaps(userContent, serpResults, competitorDomains);
  gaps.push(...competitorGaps);

  return gaps;
}

/**
 * Find keyword gaps
 */
async function findKeywordGaps(userContent, serpResults) {
  const gaps = [];
  const userKeywords = new Set();

  // Extract keywords from user content
  userContent.forEach(content => {
    if (content.entities && content.entities.keywords) {
      content.entities.keywords.forEach(keyword => userKeywords.add(keyword.toLowerCase()));
    }
  });

  // Analyze SERP results for missing keywords
  serpResults.forEach(serp => {
    if (serp.results && serp.results.length > 0) {
      const competitorKeywords = new Set();
      
      serp.results.forEach(result => {
        // Extract keywords from competitor titles and snippets
        const text = `${result.title} ${result.snippet}`.toLowerCase();
        const words = text.match(/\b\w{4,}\b/g) || [];
        words.forEach(word => competitorKeywords.add(word));
      });

      // Find keywords competitors use but user doesn't
      const missingKeywords = Array.from(competitorKeywords)
        .filter(keyword => !userKeywords.has(keyword))
        .slice(0, 10);

      if (missingKeywords.length > 0) {
        gaps.push({
          topic: `${serp.keyword} - Keyword Gap`,
          description: `Competitors are ranking for keywords you're not targeting`,
          keywords: missingKeywords,
          gapType: 'keyword',
          priority: 'medium',
          opportunityScore: 0, // Will be calculated later
        });
      }
    }
  });

  return gaps;
}

/**
 * Find content type gaps
 */
async function findContentTypeGaps(userContent, serpResults) {
  const gaps = [];
  const contentTypes = {
    'how-to': ['how to', 'tutorial', 'guide', 'step by step'],
    'comparison': ['vs', 'versus', 'compare', 'comparison', 'best'],
    'review': ['review', 'rating', 'opinion', 'experience'],
    'list': ['top', 'best', 'list of', 'ultimate'],
    'definition': ['what is', 'definition', 'meaning', 'explained'],
  };

  // Analyze what content types competitors are using
  const competitorContentTypes = new Set();
  serpResults.forEach(serp => {
    serp.results?.forEach(result => {
      const title = result.title.toLowerCase();
      Object.entries(contentTypes).forEach(([type, patterns]) => {
        if (patterns.some(pattern => title.includes(pattern))) {
          competitorContentTypes.add(type);
        }
      });
    });
  });

  // Check what content types user is missing
  const userContentTypes = new Set();
  userContent.forEach(content => {
    const title = content.title.toLowerCase();
    Object.entries(contentTypes).forEach(([type, patterns]) => {
      if (patterns.some(pattern => title.includes(pattern))) {
        userContentTypes.add(type);
      }
    });
  });

  // Find missing content types
  competitorContentTypes.forEach(type => {
    if (!userContentTypes.has(type)) {
      gaps.push({
        topic: `${type.charAt(0).toUpperCase() + type.slice(1)} Content`,
        description: `Create ${type} content to match competitor strategies`,
        keywords: contentTypes[type],
        gapType: 'content',
        priority: 'medium',
        opportunityScore: 0,
        contentSuggestions: [{
          title: `Create ${type} content`,
          contentType: type === 'how-to' ? 'tutorial' : type === 'comparison' ? 'comparison' : 'blog',
          estimatedLength: type === 'how-to' ? 2000 : type === 'list' ? 1500 : 1200,
          targetKeywords: contentTypes[type].slice(0, 3),
          difficulty: 'medium',
        }],
      });
    }
  });

  return gaps;
}

/**
 * Find seasonal gaps
 */
async function findSeasonalGaps(industry, userContent) {
  const gaps = [];
  
  // Industry-specific seasonal topics
  const seasonalTopics = {
    'technology': [
      { topic: 'Year-end Tech Trends', season: 'winter', keywords: ['tech trends', 'predictions', 'future'] },
      { topic: 'Back to School Tech', season: 'fall', keywords: ['student tech', 'school apps', 'education'] },
    ],
    'marketing': [
      { topic: 'Holiday Marketing Campaigns', season: 'winter', keywords: ['holiday marketing', 'christmas campaigns', 'seasonal ads'] },
      { topic: 'Summer Marketing Strategies', season: 'summer', keywords: ['summer marketing', 'vacation campaigns'] },
    ],
    'ecommerce': [
      { topic: 'Black Friday Preparation', season: 'fall', keywords: ['black friday', 'cyber monday', 'holiday sales'] },
      { topic: 'Spring Cleaning Sales', season: 'spring', keywords: ['spring sales', 'declutter', 'organization'] },
    ],
    'general': [
      { topic: 'New Year Resolutions', season: 'winter', keywords: ['new year', 'resolutions', 'goals'] },
      { topic: 'Summer Planning', season: 'spring', keywords: ['summer planning', 'vacation', 'activities'] },
    ],
  };

  const currentMonth = new Date().getMonth();
  const currentSeason = getCurrentSeason(currentMonth);
  
  const relevantTopics = seasonalTopics[industry] || seasonalTopics['general'];
  
  relevantTopics.forEach(seasonalTopic => {
    if (seasonalTopic.season === currentSeason) {
      // Check if user has content for this seasonal topic
      const hasSeasonalContent = userContent.some(content => 
        seasonalTopic.keywords.some(keyword => 
          content.title.toLowerCase().includes(keyword) ||
          content.content.toLowerCase().includes(keyword)
        )
      );

      if (!hasSeasonalContent) {
        gaps.push({
          topic: seasonalTopic.topic,
          description: `Seasonal content opportunity for ${currentSeason}`,
          keywords: seasonalTopic.keywords,
          gapType: 'seasonal',
          priority: 'high',
          opportunityScore: 0,
        });
      }
    }
  });

  return gaps;
}

/**
 * Find competitor gaps
 */
async function findCompetitorGaps(userContent, serpResults, competitorDomains) {
  const gaps = [];
  const userTopics = new Set();

  // Extract topics from user content
  userContent.forEach(content => {
    const topics = extractTopics(content.content);
    topics.forEach(topic => userTopics.add(topic.toLowerCase()));
  });

  // Analyze competitor topics from SERP results
  const competitorTopics = new Map();
  
  serpResults.forEach(serp => {
    serp.results?.forEach(result => {
      const domain = extractDomain(result.link);
      if (competitorDomains.length === 0 || competitorDomains.includes(domain)) {
        const topics = extractTopics(`${result.title} ${result.snippet}`);
        topics.forEach(topic => {
          const topicLower = topic.toLowerCase();
          if (!userTopics.has(topicLower)) {
            if (!competitorTopics.has(topicLower)) {
              competitorTopics.set(topicLower, { count: 0, domains: new Set(), examples: [] });
            }
            competitorTopics.get(topicLower).count++;
            competitorTopics.get(topicLower).domains.add(domain);
            competitorTopics.get(topicLower).examples.push(result.title);
          }
        });
      }
    });
  });

  // Create gaps for topics multiple competitors cover but user doesn't
  competitorTopics.forEach((data, topic) => {
    if (data.count >= 2 && data.domains.size >= 2) {
      gaps.push({
        topic: topic.charAt(0).toUpperCase() + topic.slice(1),
        description: `Multiple competitors are covering this topic`,
        keywords: [topic],
        gapType: 'competitor',
        priority: data.count >= 5 ? 'high' : 'medium',
        opportunityScore: 0,
        competitorAnalysis: {
          competitorsRanking: Array.from(data.domains).map(domain => ({
            domain,
            position: Math.floor(Math.random() * 10) + 1, // Simplified
            contentQuality: Math.floor(Math.random() * 30) + 70,
            contentLength: Math.floor(Math.random() * 1000) + 1000,
          })),
          averageCompetitorScore: 75,
          marketSaturation: Math.min(data.count * 10, 100),
        },
      });
    }
  });

  return gaps;
}

/**
 * Score topic gaps based on opportunity and relevance
 */
async function scoreTopicGaps(gaps, userId, industry) {
  const onboardingData = await OnboardingData.findOne({ userId });
  
  return gaps.map(gap => {
    let score = 50; // Base score

    // Priority scoring
    if (gap.priority === 'high') score += 20;
    else if (gap.priority === 'critical') score += 30;
    else if (gap.priority === 'low') score -= 10;

    // Gap type scoring
    if (gap.gapType === 'seasonal') score += 15;
    else if (gap.gapType === 'competitor') score += 10;
    else if (gap.gapType === 'keyword') score += 5;

    // Industry relevance
    if (onboardingData) {
      const industryMatch = calculateIndustryMatch(gap.keywords, onboardingData.industry);
      score += industryMatch * 20;
      
      gap.userRelevance = {
        industryMatch: Math.round(industryMatch * 100),
        businessGoalAlignment: Math.floor(Math.random() * 30) + 70, // Simplified
        resourceRequirement: gap.gapType === 'seasonal' ? 'medium' : 'low',
      };
    }

    // Market opportunity (simplified calculation)
    if (gap.competitorAnalysis) {
      const saturation = gap.competitorAnalysis.marketSaturation || 50;
      score += Math.max(0, (100 - saturation) / 2);
    }

    gap.opportunityScore = Math.min(100, Math.max(0, Math.round(score)));
    return gap;
  }).sort((a, b) => b.opportunityScore - a.opportunityScore);
}

/**
 * Calculate industry match score
 */
function calculateIndustryMatch(keywords, userIndustry) {
  if (!userIndustry || !keywords) return 0.5;
  
  const industryKeywords = {
    'technology': ['tech', 'software', 'app', 'digital', 'ai', 'machine learning'],
    'marketing': ['marketing', 'advertising', 'campaign', 'brand', 'seo', 'social media'],
    'ecommerce': ['ecommerce', 'online store', 'shopping', 'retail', 'sales', 'product'],
    'healthcare': ['health', 'medical', 'wellness', 'fitness', 'nutrition', 'therapy'],
    'finance': ['finance', 'money', 'investment', 'banking', 'insurance', 'loan'],
  };

  const industryTerms = industryKeywords[userIndustry.toLowerCase()] || [];
  const keywordText = keywords.join(' ').toLowerCase();
  
  const matches = industryTerms.filter(term => keywordText.includes(term)).length;
  return Math.min(1, matches / Math.max(1, industryTerms.length));
}

/**
 * Get current season based on month
 */
function getCurrentSeason(month) {
  if (month >= 2 && month <= 4) return 'spring';
  if (month >= 5 && month <= 7) return 'summer';
  if (month >= 8 && month <= 10) return 'fall';
  return 'winter';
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
 * Get topic gaps for a user
 */
export async function getTopicGaps(userId, options = {}) {
  try {
    const { gapType, priority, status, limit = 20, page = 1 } = options;
    
    const query = { userId };
    if (gapType) query.gapType = gapType;
    if (priority) query.priority = priority;
    if (status) query.status = status;

    const gaps = await TopicGap.find(query)
      .sort({ opportunityScore: -1, createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await TopicGap.countDocuments(query);

    return {
      gaps,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
      },
    };
  } catch (error) {
    throw new Error(`Failed to get topic gaps: ${error.message}`);
  }
}

/**
 * Update topic gap status
 */
export async function updateTopicGapStatus(gapId, userId, status) {
  try {
    const gap = await TopicGap.findOneAndUpdate(
      { _id: gapId, userId },
      { status },
      { new: true }
    );

    if (!gap) {
      throw new Error('Topic gap not found');
    }

    return gap;
  } catch (error) {
    throw new Error(`Failed to update topic gap: ${error.message}`);
  }
}
