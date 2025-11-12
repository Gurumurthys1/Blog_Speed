import express from 'express';
import { body, validationResult } from 'express-validator';
import { protect } from '../middleware/auth.js';
import CrawledData from '../models/CrawledData.js';
import { crawlUrl, normalizeText } from '../services/crawler.js';
import { extractEntities, extractTopics } from '../services/ner.js';
import { processAndStore } from '../services/vectorDB.js';

const router = express.Router();

// @route   POST /api/crawler/crawl
// @desc    Crawl a URL and process the data
// @access  Private
router.post(
  '/crawl',
  protect,
  [
    body('url')
      .isURL({ require_protocol: true })
      .withMessage('Please provide a valid URL with protocol (http:// or https://)'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    const { url } = req.body;

    try {
      // Check if URL already crawled by this user
      let existingData = await CrawledData.findOne({
        url,
        crawledBy: req.user._id,
      });

      if (existingData) {
        return res.status(200).json({
          success: true,
          message: 'URL already crawled',
          data: existingData,
        });
      }

      // Create initial record
      const crawledData = await CrawledData.create({
        url,
        title: 'Processing...',
        content: '',
        status: 'processing',
        crawledBy: req.user._id,
      });

      // Start async processing
      processCrawledData(crawledData._id, url, req.user._id).catch((error) => {
        console.error('Background processing error:', error);
      });

      res.status(202).json({
        success: true,
        message: 'Crawling started. Processing in background.',
        data: {
          id: crawledData._id,
          url: crawledData.url,
          status: crawledData.status,
        },
      });
    } catch (error) {
      console.error('Crawl error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to start crawling',
        error: error.message,
      });
    }
  }
);

/**
 * Process crawled data in background
 */
async function processCrawledData(dataId, url, userId) {
  try {
    // Step 1: Crawl the URL
    console.log(`🕷️  Crawling: ${url}`);
    const crawledContent = await crawlUrl(url);

    // Step 2: Normalize text
    console.log(`📝 Normalizing text for: ${url}`);
    const normalizedContent = normalizeText(crawledContent.content);

    // Step 3: Extract entities using NER
    console.log(`🔍 Extracting entities for: ${url}`);
    const entities = extractEntities(crawledContent.content);

    // Step 4: Extract topics
    const topics = extractTopics(crawledContent.content);

    // Step 5: Generate embeddings and store in vector DB
    console.log(`🧮 Generating embeddings for: ${url}`);
    const textToEmbed = `${crawledContent.title}\n${crawledContent.description}\n${normalizedContent.substring(0, 2000)}`;
    
    const vectorResult = await processAndStore(
      dataId.toString(),
      textToEmbed,
      {
        url,
        title: crawledContent.title,
        userId: userId.toString(),
        topics: topics.slice(0, 5),
      }
    );

    // Step 6: Update database with all processed data
    await CrawledData.findByIdAndUpdate(dataId, {
      title: crawledContent.title,
      description: crawledContent.description,
      content: crawledContent.content,
      metadata: crawledContent.metadata,
      entities,
      services: crawledContent.services,
      embeddings: vectorResult.embedding,
      vectorId: vectorResult.vectorId,
      status: 'completed',
    });

    console.log(`✅ Successfully processed: ${url}`);
  } catch (error) {
    console.error(`❌ Failed to process ${url}:`, error);
    
    // Update status to failed
    await CrawledData.findByIdAndUpdate(dataId, {
      status: 'failed',
      error: error.message,
    });
  }
}

// @route   GET /api/crawler/status/:id
// @desc    Get crawl status
// @access  Private
router.get('/status/:id', protect, async (req, res) => {
  try {
    const data = await CrawledData.findOne({
      _id: req.params.id,
      crawledBy: req.user._id,
    }).select('-embeddings');

    if (!data) {
      return res.status(404).json({
        success: false,
        message: 'Crawled data not found',
      });
    }

    res.json({
      success: true,
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch status',
      error: error.message,
    });
  }
});

// @route   GET /api/crawler/list
// @desc    Get all crawled data for user
// @access  Private
router.get('/list', protect, async (req, res) => {
  try {
    const { status, limit = 20, page = 1 } = req.query;

    const query = { crawledBy: req.user._id };
    if (status) {
      query.status = status;
    }

    const data = await CrawledData.find(query)
      .select('-embeddings -content')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await CrawledData.countDocuments(query);

    res.json({
      success: true,
      data,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch crawled data',
      error: error.message,
    });
  }
});

// @route   GET /api/crawler/data/:id
// @desc    Get detailed crawled data
// @access  Private
router.get('/data/:id', protect, async (req, res) => {
  try {
    const data = await CrawledData.findOne({
      _id: req.params.id,
      crawledBy: req.user._id,
    }).select('-embeddings');

    if (!data) {
      return res.status(404).json({
        success: false,
        message: 'Crawled data not found',
      });
    }

    res.json({
      success: true,
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch data',
      error: error.message,
    });
  }
});

// @route   DELETE /api/crawler/data/:id
// @desc    Delete crawled data
// @access  Private
router.delete('/data/:id', protect, async (req, res) => {
  try {
    const data = await CrawledData.findOneAndDelete({
      _id: req.params.id,
      crawledBy: req.user._id,
    });

    if (!data) {
      return res.status(404).json({
        success: false,
        message: 'Crawled data not found',
      });
    }

    // TODO: Delete from vector DB as well
    // await deleteVector(data.vectorId);

    res.json({
      success: true,
      message: 'Crawled data deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete data',
      error: error.message,
    });
  }
});

export default router;
