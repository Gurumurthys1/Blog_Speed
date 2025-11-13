import express from 'express';
import { body, validationResult } from 'express-validator';
import Blog from '../models/Blog.js';
import { protect } from '../middleware/auth.js';
import { generateBlogPost } from '../services/blogGenerator.js';
import { generateCoverImage } from '../services/imageGenerator.js';

const router = express.Router();

// @route   GET /api/blogs
// @desc    Get all user's blogs
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    const query = { userId: req.user._id };
    if (status) query.status = status;

    const blogs = await Blog.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Blog.countDocuments(query);

    res.json({
      success: true,
      data: blogs,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count,
    });
  } catch (error) {
    console.error('Get blogs error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   POST /api/blogs
// @desc    Create a new blog
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const blog = await Blog.create({
      ...req.body,
      userId: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: 'Blog created successfully',
      data: blog,
    });
  } catch (error) {
    console.error('Create blog error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   GET /api/blogs/:id
// @desc    Get single blog
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const blog = await Blog.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found',
      });
    }

    res.json({
      success: true,
      data: blog,
    });
  } catch (error) {
    console.error('Get blog error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   PUT /api/blogs/:id
// @desc    Update blog
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    const blog = await Blog.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found',
      });
    }

    res.json({
      success: true,
      message: 'Blog updated successfully',
      data: blog,
    });
  } catch (error) {
    console.error('Update blog error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   DELETE /api/blogs/:id
// @desc    Delete blog
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const blog = await Blog.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found',
      });
    }

    res.json({
      success: true,
      message: 'Blog deleted successfully',
    });
  } catch (error) {
    console.error('Delete blog error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   POST /api/blogs/generate
// @desc    Generate AI blog post from topic brief
// @access  Private
router.post(
  '/generate',
  [
    protect,
    body('topicBrief').notEmpty().withMessage('Topic brief is required'),
    body('topicBrief.title').notEmpty().withMessage('Topic title is required'),
    body('topicBrief.keywords').isArray().withMessage('Keywords must be an array'),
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
      const { topicBrief, options = {} } = req.body;

      console.log(`🤖 Starting blog generation for: ${topicBrief.title}`);

      // Generate the blog post using AI
      const result = await generateBlogPost(req.user._id, topicBrief, {
        tone: options.tone,
        targetLength: options.targetLength || 2000,
        includeImages: options.includeImages !== false,
        generateSchema: options.generateSchema !== false,
        saveDraft: options.saveDraft !== false,
        ...options
      });

      res.json({
        success: true,
        message: 'Blog post generated successfully',
        data: result.blog,
        insights: result.generationInsights,
      });

    } catch (error) {
      console.error('Blog generation error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to generate blog post',
        error: error.message,
      });
    }
  }
);

// @route   POST /api/blogs/:id/generate-cover
// @desc    Generate cover image for blog post
// @access  Private
router.post('/generate-cover/:id', protect, async (req, res) => {
  try {
    const blog = await Blog.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found',
      });
    }

    // Generate cover image
    const coverImageUrl = await generateCoverImage(blog.title, {
      style: req.body.style || 'professional',
      colors: req.body.colors || ['#3B82F6', '#1E40AF'],
      includeText: req.body.includeText !== false,
    });

    // Update blog with cover image
    blog.coverImage = coverImageUrl;
    await blog.save();

    res.json({
      success: true,
      message: 'Cover image generated successfully',
      data: {
        coverImage: coverImageUrl,
      },
    });

  } catch (error) {
    console.error('Cover image generation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate cover image',
      error: error.message,
    });
  }
});

// @route   POST /api/blogs/:id/publish
// @desc    Publish blog post
// @access  Private
router.post('/publish/:id', protect, async (req, res) => {
  try {
    const { scheduledFor } = req.body;

    const blog = await Blog.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found',
      });
    }

    // Update blog status
    if (scheduledFor) {
      blog.status = 'scheduled';
      blog.scheduledFor = new Date(scheduledFor);
    } else {
      blog.status = 'published';
      blog.publishedAt = new Date();
    }

    await blog.save();

    res.json({
      success: true,
      message: scheduledFor ? 'Blog scheduled successfully' : 'Blog published successfully',
      data: blog,
    });

  } catch (error) {
    console.error('Blog publish error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to publish blog',
      error: error.message,
    });
  }
});

// @route   GET /api/blogs/:id/preview
// @desc    Get blog preview with SEO analysis
// @access  Private
router.get('/preview/:id', protect, async (req, res) => {
  try {
    const blog = await Blog.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found',
      });
    }

    // Generate SEO analysis
    const seoAnalysis = {
      titleLength: blog.metaTitle?.length || blog.title.length,
      descriptionLength: blog.metaDescription?.length || 0,
      wordCount: blog.generationMetadata?.wordCount || 0,
      readingTime: blog.generationMetadata?.readingTime || 0,
      keywordDensity: calculateKeywordDensity(blog.content, blog.keywords),
      seoScore: calculateSEOScore(blog),
      recommendations: generateSEORecommendations(blog)
    };

    res.json({
      success: true,
      data: {
        blog,
        seoAnalysis,
        previewUrl: `${process.env.CLIENT_URL}/blog/preview/${blog._id}`,
      },
    });

  } catch (error) {
    console.error('Blog preview error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate preview',
      error: error.message,
    });
  }
});

/**
 * Helper functions for SEO analysis
 */
function calculateKeywordDensity(content, keywords) {
  if (!content || !keywords.length) return 0;
  
  const wordCount = content.split(/\s+/).length;
  let keywordCount = 0;
  
  keywords.forEach(keyword => {
    const regex = new RegExp(keyword, 'gi');
    const matches = content.match(regex);
    keywordCount += matches ? matches.length : 0;
  });
  
  return ((keywordCount / wordCount) * 100).toFixed(2);
}

function calculateSEOScore(blog) {
  let score = 0;
  
  // Title optimization (20 points)
  if (blog.metaTitle && blog.metaTitle.length >= 50 && blog.metaTitle.length <= 60) {
    score += 20;
  } else if (blog.title.length >= 50 && blog.title.length <= 60) {
    score += 15;
  }
  
  // Meta description (20 points)
  if (blog.metaDescription && blog.metaDescription.length >= 150 && blog.metaDescription.length <= 160) {
    score += 20;
  }
  
  // Content length (20 points)
  const wordCount = blog.generationMetadata?.wordCount || blog.content.split(/\s+/).length;
  if (wordCount >= 1500) score += 20;
  else if (wordCount >= 1000) score += 15;
  else if (wordCount >= 500) score += 10;
  
  // Keywords (20 points)
  if (blog.keywords && blog.keywords.length > 0) {
    score += 20;
  }
  
  // Structure (20 points)
  if (blog.content.includes('<h2>')) score += 10;
  if (blog.content.includes('<h3>')) score += 5;
  if (blog.content.includes('<ul>') || blog.content.includes('<ol>')) score += 5;
  
  return Math.min(100, score);
}

function generateSEORecommendations(blog) {
  const recommendations = [];
  
  if (!blog.metaTitle || blog.metaTitle.length < 50) {
    recommendations.push('Add a meta title between 50-60 characters');
  }
  
  if (!blog.metaDescription || blog.metaDescription.length < 150) {
    recommendations.push('Add a meta description between 150-160 characters');
  }
  
  const wordCount = blog.generationMetadata?.wordCount || blog.content.split(/\s+/).length;
  if (wordCount < 1000) {
    recommendations.push('Consider expanding content to at least 1000 words');
  }
  
  if (!blog.keywords || blog.keywords.length === 0) {
    recommendations.push('Add target keywords for better SEO');
  }
  
  if (!blog.content.includes('<h2>')) {
    recommendations.push('Add H2 headings to improve content structure');
  }
  
  if (!blog.coverImage) {
    recommendations.push('Add a cover image to improve engagement');
  }
  
  return recommendations;
}

export default router;
