import express from 'express';
import { body, validationResult } from 'express-validator';
import { protect } from '../middleware/auth.js';
import { generateOptimalTopics } from '../services/topicGenerator.js';
import OnboardingData from '../models/OnboardingData.js';

const router = express.Router();

// @route   POST /api/topics/generate
// @desc    Generate optimal topics based on complete project flow
// @access  Private
router.post(
  '/generate',
  [
    protect,
    body('targetKeywords').optional().isArray().withMessage('Target keywords must be an array'),
    body('industry').optional().trim().notEmpty().withMessage('Industry must be a non-empty string'),
    body('contentType').optional().isIn(['blog', 'guide', 'tutorial', 'comparison', 'case-study']).withMessage('Invalid content type'),
    body('difficulty').optional().isIn(['easy', 'medium', 'hard']).withMessage('Invalid difficulty level'),
    body('maxTopics').optional().isInt({ min: 1, max: 20 }).withMessage('Max topics must be between 1 and 20'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    try {
      const {
        targetKeywords = [],
        industry,
        contentType = 'blog',
        difficulty = 'medium',
        minOpportunityScore = 50,
        maxTopics = 10
      } = req.body;

      console.log(`🎯 Generating topics for user: ${req.user._id}`);

      // Generate optimal topics using the complete flow
      const result = await generateOptimalTopics(req.user._id, {
        targetKeywords,
        industry,
        contentType,
        difficulty,
        minOpportunityScore,
        maxTopics
      });

      res.json({
        success: true,
        message: `Generated ${result.topics.length} optimal topics`,
        data: result
      });

    } catch (error) {
      console.error('Topic generation error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to generate topics',
        error: error.message,
      });
    }
  }
);

// @route   GET /api/topics/suggestions
// @desc    Get topic suggestions based on user's onboarding data
// @access  Private
router.get('/suggestions', protect, async (req, res) => {
  try {
    const onboarding = await OnboardingData.findOne({ userId: req.user._id });
    
    if (!onboarding) {
      return res.status(404).json({
        success: false,
        message: 'Please complete onboarding first to get personalized topic suggestions',
      });
    }

    // Generate quick topic suggestions based on onboarding
    const quickSuggestions = generateQuickSuggestions(onboarding);

    res.json({
      success: true,
      data: {
        suggestions: quickSuggestions,
        userContext: {
          industry: onboarding.industry,
          companyName: onboarding.companyName,
          services: onboarding.services,
          preferredKeywords: onboarding.preferredKeywords
        }
      }
    });

  } catch (error) {
    console.error('Topic suggestions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get topic suggestions',
      error: error.message,
    });
  }
});

// @route   POST /api/topics/analyze-keyword
// @desc    Analyze a specific keyword for topic potential
// @access  Private
router.post(
  '/analyze-keyword',
  [
    protect,
    body('keyword').trim().notEmpty().withMessage('Keyword is required'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    try {
      const { keyword } = req.body;

      // Quick keyword analysis for topic potential
      const analysis = await analyzeKeywordPotential(keyword, req.user._id);

      res.json({
        success: true,
        data: analysis
      });

    } catch (error) {
      console.error('Keyword analysis error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to analyze keyword',
        error: error.message,
      });
    }
  }
);

// @route   GET /api/topics/trending
// @desc    Get trending topics for user's industry
// @access  Private
router.get('/trending', protect, async (req, res) => {
  try {
    const onboarding = await OnboardingData.findOne({ userId: req.user._id });
    const industry = req.query.industry || onboarding?.industry || 'general';

    const trendingTopics = generateTrendingTopics(industry);

    res.json({
      success: true,
      data: {
        industry,
        topics: trendingTopics,
        lastUpdated: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Trending topics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get trending topics',
      error: error.message,
    });
  }
});

// Helper functions

function generateQuickSuggestions(onboarding) {
  const { industry, services, usp, companyName } = onboarding;
  
  const suggestions = [
    {
      title: `${industry} Best Practices for ${new Date().getFullYear()}`,
      type: 'best-practices',
      keywords: [industry, 'best practices', new Date().getFullYear().toString()],
      difficulty: 'medium',
      estimatedLength: 2000,
      reason: 'Based on your industry focus'
    },
    {
      title: `How ${companyName} Can Leverage ${industry} Trends`,
      type: 'strategy',
      keywords: [industry, 'trends', 'strategy'],
      difficulty: 'easy',
      estimatedLength: 1500,
      reason: 'Personalized for your company'
    }
  ];

  // Add service-specific suggestions
  if (services && services.length > 0) {
    services.slice(0, 2).forEach(service => {
      suggestions.push({
        title: `Complete Guide to ${service}`,
        type: 'guide',
        keywords: [service, 'guide', industry],
        difficulty: 'medium',
        estimatedLength: 2500,
        reason: `Based on your service: ${service}`
      });
    });
  }

  // Add USP-based suggestion
  if (usp) {
    suggestions.push({
      title: `Why ${usp} Matters in ${industry}`,
      type: 'thought-leadership',
      keywords: [usp, industry, 'importance'],
      difficulty: 'hard',
      estimatedLength: 1800,
      reason: 'Highlights your unique selling proposition'
    });
  }

  return suggestions.slice(0, 5); // Limit to 5 suggestions
}

async function analyzeKeywordPotential(keyword, userId) {
  // Simplified keyword analysis
  const analysis = {
    keyword,
    potential: 'medium', // This would come from actual SERP analysis
    estimatedDifficulty: Math.floor(Math.random() * 50) + 25,
    estimatedVolume: Math.floor(Math.random() * 10000) + 1000,
    topicSuggestions: [
      `Complete Guide to ${keyword}`,
      `${keyword} Best Practices`,
      `How to Master ${keyword}`,
      `${keyword} vs Alternatives`,
      `${keyword} Case Studies`
    ],
    competitionLevel: 'medium',
    recommendedContentTypes: ['guide', 'tutorial', 'comparison'],
    seoOpportunity: Math.floor(Math.random() * 40) + 60
  };

  return analysis;
}

function generateTrendingTopics(industry) {
  const trendingByIndustry = {
    'marketing': [
      'AI-Powered Marketing Automation',
      'Privacy-First Marketing Strategies',
      'Voice Search Optimization',
      'Interactive Content Marketing',
      'Sustainable Marketing Practices'
    ],
    'technology': [
      'Edge Computing Applications',
      'Quantum Computing Basics',
      'Low-Code Development Platforms',
      'AI Ethics and Governance',
      'Cybersecurity Mesh Architecture'
    ],
    'healthcare': [
      'Telemedicine Best Practices',
      'AI in Medical Diagnosis',
      'Patient Data Privacy',
      'Digital Health Transformation',
      'Wearable Health Technology'
    ],
    'finance': [
      'DeFi and Traditional Banking',
      'Cryptocurrency Regulations',
      'AI in Financial Services',
      'Digital Payment Innovations',
      'ESG Investment Strategies'
    ]
  };

  const topics = trendingByIndustry[industry.toLowerCase()] || trendingByIndustry['marketing'];
  
  return topics.map((topic, index) => ({
    title: topic,
    trendScore: 90 - (index * 5),
    keywords: topic.toLowerCase().split(' ').slice(0, 3),
    estimatedSearchVolume: Math.floor(Math.random() * 15000) + 5000,
    difficulty: ['easy', 'medium', 'hard'][Math.floor(Math.random() * 3)],
    contentTypes: ['blog', 'guide', 'analysis'],
    lastUpdated: new Date().toISOString()
  }));
}

export default router;
