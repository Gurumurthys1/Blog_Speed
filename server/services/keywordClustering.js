import KeywordCluster from '../models/KeywordCluster.js';
import SerpResult from '../models/SerpResult.js';
import CrawledData from '../models/CrawledData.js';
import { generateEmbedding, searchSimilar, processAndStore } from './vectorDB.js';
import { extractTopics } from './ner.js';

/**
 * Create keyword clusters using semantic similarity
 * @param {Array} keywords - Array of keyword objects
 * @param {string} userId - User ID
 * @param {Object} options - Clustering options
 * @returns {Promise<Array>} - Generated clusters
 */
export async function createKeywordClusters(keywords, userId, options = {}) {
  try {
    const {
      similarityThreshold = 0.7,
      maxClustersPerGroup = 5,
      minKeywordsPerCluster = 2,
    } = options;

    console.log(`🔗 Starting keyword clustering for ${keywords.length} keywords`);

    // Generate embeddings for all keywords
    const keywordEmbeddings = await Promise.all(
      keywords.map(async (keyword) => {
        const embedding = await generateEmbedding(keyword.keyword || keyword);
        return {
          keyword: keyword.keyword || keyword,
          searchVolume: keyword.searchVolume || 0,
          difficulty: keyword.difficulty || 0,
          cpc: keyword.cpc || 0,
          embedding,
        };
      })
    );

    // Perform clustering using cosine similarity
    const clusters = performSemanticClustering(
      keywordEmbeddings,
      similarityThreshold,
      minKeywordsPerCluster
    );

    // Save clusters to database
    const savedClusters = await Promise.all(
      clusters.map(async (cluster, index) => {
        const primaryKeyword = cluster.keywords[0];
        const clusterName = await generateClusterName(cluster.keywords);
        const searchIntent = determineSearchIntent(cluster.keywords);
        const topicCategory = await determineTopicCategory(cluster.keywords);

        // Generate cluster embedding
        const clusterText = cluster.keywords.map(k => k.keyword).join(' ');
        const vectorResult = await processAndStore(
          `cluster_${userId}_${Date.now()}_${index}`,
          clusterText,
          {
            type: 'keyword_cluster',
            userId,
            primaryKeyword: primaryKeyword.keyword,
          }
        );

        const keywordCluster = await KeywordCluster.create({
          clusterName,
          primaryKeyword: primaryKeyword.keyword,
          keywords: cluster.keywords.map(k => ({
            keyword: k.keyword,
            searchVolume: k.searchVolume,
            difficulty: k.difficulty,
            cpc: k.cpc,
            similarity: k.similarity,
          })),
          searchIntent,
          topicCategory,
          embeddings: vectorResult.embedding,
          vectorId: vectorResult.vectorId,
          userId,
          status: 'completed',
        });

        // Analyze content gaps for this cluster
        const contentGaps = await analyzeClusterContentGaps(keywordCluster);
        keywordCluster.contentGaps = contentGaps;
        await keywordCluster.save();

        return keywordCluster;
      })
    );

    console.log(`✅ Created ${savedClusters.length} keyword clusters`);
    return savedClusters;
  } catch (error) {
    console.error('Keyword clustering error:', error);
    throw new Error(`Failed to create keyword clusters: ${error.message}`);
  }
}

/**
 * Perform semantic clustering using cosine similarity
 */
function performSemanticClustering(keywordEmbeddings, threshold, minSize) {
  const clusters = [];
  const used = new Set();

  for (let i = 0; i < keywordEmbeddings.length; i++) {
    if (used.has(i)) continue;

    const cluster = {
      keywords: [keywordEmbeddings[i]],
      centroid: [...keywordEmbeddings[i].embedding],
    };

    // Find similar keywords
    for (let j = i + 1; j < keywordEmbeddings.length; j++) {
      if (used.has(j)) continue;

      const similarity = cosineSimilarity(
        keywordEmbeddings[i].embedding,
        keywordEmbeddings[j].embedding
      );

      if (similarity >= threshold) {
        cluster.keywords.push({
          ...keywordEmbeddings[j],
          similarity,
        });
        used.add(j);
      }
    }

    // Only keep clusters with minimum size
    if (cluster.keywords.length >= minSize) {
      // Sort keywords by search volume (descending)
      cluster.keywords.sort((a, b) => (b.searchVolume || 0) - (a.searchVolume || 0));
      clusters.push(cluster);
      used.add(i);
    }
  }

  return clusters;
}

/**
 * Calculate cosine similarity between two vectors
 */
function cosineSimilarity(vecA, vecB) {
  if (vecA.length !== vecB.length) return 0;

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }

  if (normA === 0 || normB === 0) return 0;

  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Generate cluster name based on keywords
 */
async function generateClusterName(keywords) {
  const keywordTexts = keywords.map(k => k.keyword).join(' ');
  const topics = extractTopics(keywordTexts);
  
  if (topics.length > 0) {
    return topics[0].charAt(0).toUpperCase() + topics[0].slice(1);
  }
  
  // Fallback: use most common words
  const words = keywordTexts.toLowerCase().split(/\s+/);
  const wordCount = {};
  
  words.forEach(word => {
    if (word.length > 3) {
      wordCount[word] = (wordCount[word] || 0) + 1;
    }
  });
  
  const mostCommon = Object.entries(wordCount)
    .sort(([,a], [,b]) => b - a)[0];
  
  return mostCommon ? mostCommon[0].charAt(0).toUpperCase() + mostCommon[0].slice(1) : 'Keyword Cluster';
}

/**
 * Determine search intent for a cluster
 */
function determineSearchIntent(keywords) {
  const intentKeywords = {
    informational: ['what', 'how', 'why', 'guide', 'tutorial', 'learn', 'understand'],
    transactional: ['buy', 'purchase', 'order', 'shop', 'price', 'cost', 'cheap'],
    commercial: ['best', 'top', 'review', 'compare', 'vs', 'alternative'],
    navigational: ['login', 'website', 'official', 'homepage'],
  };

  const keywordText = keywords.map(k => k.keyword).join(' ').toLowerCase();
  
  let maxScore = 0;
  let detectedIntent = 'informational';
  
  Object.entries(intentKeywords).forEach(([intent, words]) => {
    const score = words.reduce((acc, word) => {
      return acc + (keywordText.includes(word) ? 1 : 0);
    }, 0);
    
    if (score > maxScore) {
      maxScore = score;
      detectedIntent = intent;
    }
  });
  
  return detectedIntent;
}

/**
 * Determine topic category for keywords
 */
async function determineTopicCategory(keywords) {
  const keywordText = keywords.map(k => k.keyword).join(' ');
  const topics = extractTopics(keywordText);
  
  // Use the most prominent topic or create a category
  if (topics.length > 0) {
    return topics[0];
  }
  
  return 'General';
}

/**
 * Analyze content gaps for a keyword cluster
 */
async function analyzeClusterContentGaps(cluster) {
  try {
    const gaps = [];
    
    // Check if user has content for these keywords
    const userContent = await CrawledData.find({
      crawledBy: cluster.userId,
      $or: [
        { 'entities.keywords': { $in: cluster.keywords.map(k => k.keyword) } },
        { content: { $regex: cluster.keywords.map(k => k.keyword).join('|'), $options: 'i' } },
      ],
    });

    if (userContent.length === 0) {
      gaps.push({
        gap: 'No existing content',
        priority: 'high',
        opportunity: `Create comprehensive content targeting: ${cluster.keywords.slice(0, 3).map(k => k.keyword).join(', ')}`,
      });
    }

    // Check for SERP competition
    const serpData = await SerpResult.findOne({
      keyword: cluster.primaryKeyword,
      userId: cluster.userId,
      status: 'completed',
    });

    if (serpData && serpData.competitorAnalysis) {
      const avgDifficulty = serpData.competitorAnalysis.topDomains.length;
      
      if (avgDifficulty > 7) {
        gaps.push({
          gap: 'High competition',
          priority: 'medium',
          opportunity: 'Focus on long-tail variations and niche angles',
        });
      } else if (avgDifficulty < 3) {
        gaps.push({
          gap: 'Low competition opportunity',
          priority: 'high',
          opportunity: 'Quick win potential - create content immediately',
        });
      }
    }

    // Check for semantic gaps
    if (cluster.keywords.length < 5) {
      gaps.push({
        gap: 'Limited keyword coverage',
        priority: 'medium',
        opportunity: 'Research more related keywords to expand cluster',
      });
    }

    return gaps;
  } catch (error) {
    console.error('Content gap analysis error:', error);
    return [];
  }
}

/**
 * Get keyword clusters for a user
 */
export async function getKeywordClusters(userId, options = {}) {
  try {
    const { topicCategory, searchIntent, limit = 20, page = 1 } = options;
    
    const query = { userId };
    if (topicCategory) query.topicCategory = topicCategory;
    if (searchIntent) query.searchIntent = searchIntent;

    const clusters = await KeywordCluster.find(query)
      .sort({ 'competitorAnalysis.marketOpportunity': -1, createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await KeywordCluster.countDocuments(query);

    return {
      clusters,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
      },
    };
  } catch (error) {
    throw new Error(`Failed to get keyword clusters: ${error.message}`);
  }
}

/**
 * Find similar clusters using vector search
 */
export async function findSimilarClusters(clusterText, userId, limit = 5) {
  try {
    const queryEmbedding = await generateEmbedding(clusterText);
    
    const similarVectors = await searchSimilar(queryEmbedding, limit, {
      type: 'keyword_cluster',
      userId,
    });

    const clusterIds = similarVectors.map(v => v.metadata.primaryKeyword);
    
    const clusters = await KeywordCluster.find({
      userId,
      primaryKeyword: { $in: clusterIds },
    });

    return clusters;
  } catch (error) {
    throw new Error(`Failed to find similar clusters: ${error.message}`);
  }
}

/**
 * Update cluster with competitor analysis
 */
export async function updateClusterCompetitorAnalysis(clusterId, userId) {
  try {
    const cluster = await KeywordCluster.findOne({ _id: clusterId, userId });
    if (!cluster) {
      throw new Error('Cluster not found');
    }

    // Get SERP data for primary keyword
    const serpData = await SerpResult.findOne({
      keyword: cluster.primaryKeyword,
      userId,
      status: 'completed',
    });

    if (serpData && serpData.competitorAnalysis) {
      const competitorAnalysis = {
        topCompetitors: serpData.competitorAnalysis.topDomains
          .slice(0, 5)
          .map(d => d.domain),
        averageDifficulty: Math.min(serpData.competitorAnalysis.topDomains.length * 10, 100),
        marketOpportunity: Math.max(100 - (serpData.competitorAnalysis.topDomains.length * 8), 10),
      };

      cluster.competitorAnalysis = competitorAnalysis;
      await cluster.save();
    }

    return cluster;
  } catch (error) {
    throw new Error(`Failed to update competitor analysis: ${error.message}`);
  }
}
