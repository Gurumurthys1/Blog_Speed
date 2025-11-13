import express from 'express';
import mongoose from 'mongoose';
import User from '../models/User.js';
import OnboardingData from '../models/OnboardingData.js';
import CrawledData from '../models/CrawledData.js';
import { protect } from '../middleware/auth.js';
import { adminAuth } from '../middleware/adminAuth.js';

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

export default router;
