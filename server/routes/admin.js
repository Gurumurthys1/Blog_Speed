import express from 'express';
import mongoose from 'mongoose';
import User from '../models/User.js';
import OnboardingData from '../models/OnboardingData.js';
import CrawledData from '../models/CrawledData.js';
import SerpResult from '../models/SerpResult.js';
import KeywordCluster from '../models/KeywordCluster.js';
import TopicGap from '../models/TopicGap.js';
import { protect } from '../middleware/auth.js';
import { adminAuth } from '../middleware/adminAuth.js';
import { analyzeSERP, getSERPResults, getSERPAnalysisById } from '../services/serpAnalysis.js';
import { createKeywordClusters, getKeywordClusters, findSimilarClusters } from '../services/keywordClustering.js';
import { identifyTopicGaps, getTopicGaps, updateTopicGapStatus } from '../services/topicGapAnalysis.js';

const router = express.Router();

// Apply authentication and admin check to all routes
router.use(protect);
router.use(adminAuth);

/**
 * @route   GET /api/admin/dashboard
 * @desc    Get dashboard statistics
 * @access  Admin
 */
router.get('/dashboard', async (req, res) => {
  try {
    // Get total counts
    const totalUsers = await User.countDocuments();
    const totalCompanies = await OnboardingData.countDocuments();
    const totalCrawledPages = await CrawledData.countDocuments();
    const completedCrawls = await CrawledData.countDocuments({ status: 'completed' });
    const processingCrawls = await CrawledData.countDocuments({ status: 'processing' });
    const failedCrawls = await CrawledData.countDocuments({ status: 'failed' });

    // Get companies with onboarding status
    const companiesWithOnboarding = await OnboardingData.countDocuments();
    const companiesWithoutOnboarding = totalUsers - companiesWithOnboarding;

    // Get recent activities
    const recentCompanies = await OnboardingData.find()
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(5)
      .select('companyName industry createdAt');

    const recentCrawls = await CrawledData.find()
      .populate('crawledBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(5)
      .select('url title status createdAt');

    // Get crawl statistics by company
    const crawlsByCompany = await CrawledData.aggregate([
      {
        $group: {
          _id: '$crawledBy',
          totalCrawls: { $sum: 1 },
          completedCrawls: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] },
          },
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user',
        },
      },
      {
        $unwind: '$user',
      },
      {
        $project: {
          userName: '$user.name',
          userEmail: '$user.email',
          totalCrawls: 1,
          completedCrawls: 1,
        },
      },
      {
        $sort: { totalCrawls: -1 },
      },
      {
        $limit: 10,
      },
    ]);

    res.json({
      success: true,
      data: {
        overview: {
          totalUsers,
          totalCompanies,
          totalCrawledPages,
          completedCrawls,
          processingCrawls,
          failedCrawls,
          companiesWithOnboarding,
          companiesWithoutOnboarding,
        },
        recentActivities: {
          companies: recentCompanies,
          crawls: recentCrawls,
        },
        crawlsByCompany,
      },
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard data',
      error: error.message,
    });
  }
});

/**
 * @route   GET /api/admin/companies
 * @desc    Get all companies with details
 * @access  Admin
 */
router.get('/companies', async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;

    // Build search query
    let userQuery = {};
    if (search) {
      userQuery = {
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
        ],
      };
    }

    // Get users with pagination
    const users = await User.find(userQuery)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(userQuery);

    // Get onboarding data and crawl stats for each user
    const companiesWithDetails = await Promise.all(
      users.map(async (user) => {
        const onboardingData = await OnboardingData.findOne({ userId: user._id });
        const crawlStats = await CrawledData.aggregate([
          { $match: { crawledBy: user._id } },
          {
            $group: {
              _id: null,
              total: { $sum: 1 },
              completed: {
                $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] },
              },
              processing: {
                $sum: { $cond: [{ $eq: ['$status', 'processing'] }, 1, 0] },
              },
              failed: {
                $sum: { $cond: [{ $eq: ['$status', 'failed'] }, 1, 0] },
              },
            },
          },
        ]);

        return {
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            isOnboarded: user.isOnboarded,
            createdAt: user.createdAt,
          },
          onboarding: onboardingData
            ? {
                companyName: onboardingData.companyName,
                industry: onboardingData.industry,
                websiteUrl: onboardingData.websiteUrl,
                targetAudience: onboardingData.targetAudience,
                completedAt: onboardingData.createdAt,
              }
            : null,
          crawlStats: crawlStats[0] || {
            total: 0,
            completed: 0,
            processing: 0,
            failed: 0,
          },
        };
      })
    );

    res.json({
      success: true,
      data: companiesWithDetails,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Companies list error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch companies',
      error: error.message,
    });
  }
});

/**
 * @route   GET /api/admin/companies/:userId
 * @desc    Get detailed company information
 * @access  Admin
 */
router.get('/companies/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    // Get user details
    const user = await User.findById(userId).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Get onboarding data
    const onboardingData = await OnboardingData.findOne({ userId: userId });

    // Get all crawled data for this user
    const crawledData = await CrawledData.find({ crawledBy: userId })
      .sort({ createdAt: -1 })
      .select('url title status entities metadata createdAt updatedAt vectorId');

    // Get crawl statistics
    const crawlStats = await CrawledData.aggregate([
      { $match: { crawledBy: user._id } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const stats = {
      total: crawledData.length,
      completed: 0,
      processing: 0,
      failed: 0,
    };

    crawlStats.forEach((stat) => {
      stats[stat._id] = stat.count;
    });

    res.json({
      success: true,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          isOnboarded: user.isOnboarded,
          createdAt: user.createdAt,
        },
        onboarding: onboardingData,
        crawlStats: stats,
        crawledPages: crawledData,
      },
    });
  } catch (error) {
    console.error('Company details error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch company details',
      error: error.message,
    });
  }
});

/**
 * @route   GET /api/admin/crawled-data
 * @desc    Get all crawled data with filters
 * @access  Admin
 */
router.get('/crawled-data', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      status = '',
      userId = '',
      search = '',
    } = req.query;

    // Build query
    let query = {};

    if (status) {
      query.status = status;
    }

    if (userId) {
      try {
        query.crawledBy = new mongoose.Types.ObjectId(userId);
        console.log(`🔍 Filtering crawled data by userId: ${userId}`);
      } catch (error) {
        console.error(`❌ Invalid userId format: ${userId}`);
        return res.status(400).json({
          success: false,
          message: 'Invalid userId format',
        });
      }
    }

    console.log('🔍 Crawled data query:', query);

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { url: { $regex: search, $options: 'i' } },
      ];
    }

    // Get crawled data with pagination
    const crawledData = await CrawledData.find(query)
      .populate('crawledBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('-content -embeddings'); // Exclude large fields

    const total = await CrawledData.countDocuments(query);

    // Group by company
    const byCompany = await CrawledData.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$crawledBy',
          count: { $sum: 1 },
          completed: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] },
          },
          urls: { $push: '$url' },
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user',
        },
      },
      {
        $unwind: '$user',
      },
      {
        $project: {
          userName: '$user.name',
          userEmail: '$user.email',
          count: 1,
          completed: 1,
          urls: 1,
        },
      },
      {
        $sort: { count: -1 },
      },
    ]);

    res.json({
      success: true,
      data: crawledData,
      summary: {
        byCompany,
      },
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Crawled data error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch crawled data',
      error: error.message,
    });
  }
});

/**
 * @route   GET /api/admin/crawled-data/:id
 * @desc    Get detailed crawled data
 * @access  Admin
 */
router.get('/crawled-data/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const crawledData = await CrawledData.findById(id)
      .populate('crawledBy', 'name email')
      .select('-embeddings'); // Exclude embeddings array

    if (!crawledData) {
      return res.status(404).json({
        success: false,
        message: 'Crawled data not found',
      });
    }

    res.json({
      success: true,
      data: crawledData,
    });
  } catch (error) {
    console.error('Crawled data details error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch crawled data details',
      error: error.message,
    });
  }
});

/**
 * @route   DELETE /api/admin/crawled-data/:id
 * @desc    Delete crawled data
 * @access  Admin
 */
router.delete('/crawled-data/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const crawledData = await CrawledData.findByIdAndDelete(id);

    if (!crawledData) {
      return res.status(404).json({
        success: false,
        message: 'Crawled data not found',
      });
    }

    // TODO: Also delete from Pinecone vector DB if vectorId exists

    res.json({
      success: true,
      message: 'Crawled data deleted successfully',
    });
  } catch (error) {
    console.error('Delete crawled data error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete crawled data',
      error: error.message,
    });
  }
});

/**
 * @route   POST /api/admin/users/:userId/make-admin
 * @desc    Make a user an admin
 * @access  Admin
 */
router.post('/users/:userId/make-admin', async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findByIdAndUpdate(
      userId,
      { role: 'admin' },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.json({
      success: true,
      message: 'User promoted to admin successfully',
      data: user,
    });
  } catch (error) {
    console.error('Make admin error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to promote user',
      error: error.message,
    });
  }
});

// ===== SERP ANALYSIS ROUTES =====

/**
 * @route   POST /api/admin/serp/analyze
 * @desc    Start SERP analysis for a keyword
 * @access  Admin
 */
router.post('/serp/analyze', async (req, res) => {
  try {
    const { keyword, userId, location, language } = req.body;

    if (!keyword || !userId) {
      return res.status(400).json({
        success: false,
        message: 'Keyword and userId are required',
      });
    }

    const result = await analyzeSERP(keyword, userId, { location, language });

    res.json({
      success: true,
      message: 'SERP analysis started',
      data: result,
    });
  } catch (error) {
    console.error('SERP analysis error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to start SERP analysis',
      error: error.message,
    });
  }
});

/**
 * @route   GET /api/admin/serp/results
 * @desc    Get SERP analysis results
 * @access  Admin
 */
router.get('/serp/results', async (req, res) => {
  try {
    const { userId, keyword, status, limit, page } = req.query;

    const results = await getSERPResults(userId, { keyword, status, limit, page });

    res.json({
      success: true,
      data: results.results,
      pagination: results.pagination,
    });
  } catch (error) {
    console.error('Get SERP results error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get SERP results',
      error: error.message,
    });
  }
});

/**
 * @route   GET /api/admin/serp/results/:id
 * @desc    Get detailed SERP analysis
 * @access  Admin
 */
router.get('/serp/results/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.query;

    const result = await getSERPAnalysisById(id, userId);

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Get SERP analysis error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get SERP analysis',
      error: error.message,
    });
  }
});

// ===== KEYWORD CLUSTERING ROUTES =====

/**
 * @route   POST /api/admin/keywords/cluster
 * @desc    Create keyword clusters
 * @access  Admin
 */
router.post('/keywords/cluster', async (req, res) => {
  try {
    const { keywords, userId, options = {} } = req.body;

    if (!keywords || !Array.isArray(keywords) || keywords.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Keywords array is required',
      });
    }

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'UserId is required',
      });
    }

    const clusters = await createKeywordClusters(keywords, userId, options);

    res.json({
      success: true,
      message: `Created ${clusters.length} keyword clusters`,
      data: clusters,
    });
  } catch (error) {
    console.error('Keyword clustering error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create keyword clusters',
      error: error.message,
    });
  }
});

/**
 * @route   GET /api/admin/keywords/clusters
 * @desc    Get keyword clusters
 * @access  Admin
 */
router.get('/keywords/clusters', async (req, res) => {
  try {
    const { userId, topicCategory, searchIntent, limit, page } = req.query;

    const result = await getKeywordClusters(userId, {
      topicCategory,
      searchIntent,
      limit,
      page,
    });

    res.json({
      success: true,
      data: result.clusters,
      pagination: result.pagination,
    });
  } catch (error) {
    console.error('Get keyword clusters error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get keyword clusters',
      error: error.message,
    });
  }
});

/**
 * @route   GET /api/admin/keywords/clusters/similar
 * @desc    Find similar keyword clusters
 * @access  Admin
 */
router.get('/keywords/clusters/similar', async (req, res) => {
  try {
    const { text, userId, limit = 5 } = req.query;

    if (!text || !userId) {
      return res.status(400).json({
        success: false,
        message: 'Text and userId are required',
      });
    }

    const clusters = await findSimilarClusters(text, userId, parseInt(limit));

    res.json({
      success: true,
      data: clusters,
    });
  } catch (error) {
    console.error('Find similar clusters error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to find similar clusters',
      error: error.message,
    });
  }
});

// ===== TOPIC GAP ANALYSIS ROUTES =====

/**
 * @route   POST /api/admin/topics/analyze-gaps
 * @desc    Identify topic gaps for a user
 * @access  Admin
 */
router.post('/topics/analyze-gaps', async (req, res) => {
  try {
    const { userId, industry, competitorDomains, options = {} } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'UserId is required',
      });
    }

    const gaps = await identifyTopicGaps(userId, {
      industry,
      competitorDomains,
      ...options,
    });

    res.json({
      success: true,
      message: `Identified ${gaps.length} topic gaps`,
      data: gaps,
    });
  } catch (error) {
    console.error('Topic gap analysis error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to analyze topic gaps',
      error: error.message,
    });
  }
});

/**
 * @route   GET /api/admin/topics/gaps
 * @desc    Get topic gaps
 * @access  Admin
 */
router.get('/topics/gaps', async (req, res) => {
  try {
    const { userId, gapType, priority, status, limit, page } = req.query;

    const result = await getTopicGaps(userId, {
      gapType,
      priority,
      status,
      limit,
      page,
    });

    res.json({
      success: true,
      data: result.gaps,
      pagination: result.pagination,
    });
  } catch (error) {
    console.error('Get topic gaps error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get topic gaps',
      error: error.message,
    });
  }
});

/**
 * @route   PUT /api/admin/topics/gaps/:id/status
 * @desc    Update topic gap status
 * @access  Admin
 */
router.put('/topics/gaps/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, userId } = req.body;

    if (!status || !userId) {
      return res.status(400).json({
        success: false,
        message: 'Status and userId are required',
      });
    }

    const gap = await updateTopicGapStatus(id, userId, status);

    res.json({
      success: true,
      message: 'Topic gap status updated',
      data: gap,
    });
  } catch (error) {
    console.error('Update topic gap status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update topic gap status',
      error: error.message,
    });
  }
});

// ===== ANALYTICS AND INSIGHTS ROUTES =====

/**
 * @route   GET /api/admin/analytics/overview
 * @desc    Get analytics overview for all AI services
 * @access  Admin
 */
router.get('/analytics/overview', async (req, res) => {
  try {
    const { userId } = req.query;
    
    // Build query filter
    const userFilter = userId ? { userId } : {};

    // Get counts for all services
    const [serpCount, clusterCount, gapCount] = await Promise.all([
      SerpResult.countDocuments(userFilter),
      KeywordCluster.countDocuments(userFilter),
      TopicGap.countDocuments(userFilter),
    ]);

    // Get status breakdowns
    const [serpStats, clusterStats, gapStats] = await Promise.all([
      SerpResult.aggregate([
        { $match: userFilter },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      KeywordCluster.aggregate([
        { $match: userFilter },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      TopicGap.aggregate([
        { $match: userFilter },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
    ]);

    // Get recent activities
    const recentActivities = await Promise.all([
      SerpResult.find(userFilter)
        .sort({ createdAt: -1 })
        .limit(5)
        .select('keyword status createdAt')
        .populate('userId', 'name email'),
      KeywordCluster.find(userFilter)
        .sort({ createdAt: -1 })
        .limit(5)
        .select('clusterName primaryKeyword status createdAt')
        .populate('userId', 'name email'),
      TopicGap.find(userFilter)
        .sort({ createdAt: -1 })
        .limit(5)
        .select('topic opportunityScore status createdAt')
        .populate('userId', 'name email'),
    ]);

    res.json({
      success: true,
      data: {
        overview: {
          totalSerpAnalyses: serpCount,
          totalKeywordClusters: clusterCount,
          totalTopicGaps: gapCount,
        },
        statusBreakdown: {
          serp: serpStats,
          clusters: clusterStats,
          gaps: gapStats,
        },
        recentActivities: {
          serpAnalyses: recentActivities[0],
          keywordClusters: recentActivities[1],
          topicGaps: recentActivities[2],
        },
      },
    });
  } catch (error) {
    console.error('Analytics overview error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get analytics overview',
      error: error.message,
    });
  }
});

/**
 * @route   GET /api/admin/analytics/insights/:userId
 * @desc    Get comprehensive insights for a specific user
 * @access  Admin
 */
router.get('/analytics/insights/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    // Validate user exists
    const user = await User.findById(userId).select('name email');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Get comprehensive data
    const [onboarding, serpResults, clusters, gaps, crawledData] = await Promise.all([
      OnboardingData.findOne({ userId }),
      SerpResult.find({ userId }).sort({ createdAt: -1 }),
      KeywordCluster.find({ userId }).sort({ 'competitorAnalysis.marketOpportunity': -1 }),
      TopicGap.find({ userId }).sort({ opportunityScore: -1 }),
      CrawledData.find({ crawledBy: userId, status: 'completed' }),
    ]);

    // Calculate insights
    const insights = {
      contentCoverage: {
        totalPages: crawledData.length,
        uniqueDomains: new Set(crawledData.map(d => new URL(d.url).hostname)).size,
        avgContentLength: crawledData.reduce((acc, d) => acc + (d.content?.length || 0), 0) / crawledData.length || 0,
      },
      keywordOpportunities: {
        totalClusters: clusters.length,
        highOpportunityClusters: clusters.filter(c => c.competitorAnalysis?.marketOpportunity > 70).length,
        topKeywords: clusters.slice(0, 10).map(c => ({
          keyword: c.primaryKeyword,
          opportunity: c.competitorAnalysis?.marketOpportunity || 0,
          difficulty: c.competitorAnalysis?.averageDifficulty || 0,
        })),
      },
      contentGaps: {
        totalGaps: gaps.length,
        highPriorityGaps: gaps.filter(g => g.priority === 'high' || g.priority === 'critical').length,
        topOpportunities: gaps.slice(0, 10).map(g => ({
          topic: g.topic,
          score: g.opportunityScore,
          type: g.gapType,
          priority: g.priority,
        })),
      },
      competitorInsights: {
        analyzedKeywords: serpResults.filter(s => s.status === 'completed').length,
        topCompetitors: getTopCompetitors(serpResults),
        marketPosition: calculateMarketPosition(crawledData, serpResults),
      },
    };

    res.json({
      success: true,
      data: {
        user,
        onboarding,
        insights,
        rawData: {
          serpResults: serpResults.slice(0, 10), // Limit for performance
          clusters: clusters.slice(0, 10),
          gaps: gaps.slice(0, 10),
        },
      },
    });
  } catch (error) {
    console.error('User insights error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get user insights',
      error: error.message,
    });
  }
});

// Helper functions for analytics
function getTopCompetitors(serpResults) {
  const competitorCounts = {};
  
  serpResults.forEach(serp => {
    if (serp.competitorAnalysis?.topDomains) {
      serp.competitorAnalysis.topDomains.forEach(domain => {
        competitorCounts[domain.domain] = (competitorCounts[domain.domain] || 0) + domain.count;
      });
    }
  });
  
  return Object.entries(competitorCounts)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 10)
    .map(([domain, count]) => ({ domain, appearances: count }));
}

function calculateMarketPosition(crawledData, serpResults) {
  // Simplified market position calculation
  const totalContent = crawledData.length;
  const analyzedKeywords = serpResults.filter(s => s.status === 'completed').length;
  
  if (analyzedKeywords === 0) return { score: 0, position: 'Unknown' };
  
  const contentToKeywordRatio = totalContent / analyzedKeywords;
  let position = 'Emerging';
  let score = Math.min(100, contentToKeywordRatio * 20);
  
  if (score > 80) position = 'Leader';
  else if (score > 60) position = 'Challenger';
  else if (score > 40) position = 'Follower';
  
  return { score: Math.round(score), position };
}

export default router;
