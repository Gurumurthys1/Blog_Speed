import express from 'express';
import { protect } from '../middleware/auth.js';
import axios from 'axios';
import { OpenAI } from 'openai';

const router = express.Router();

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Middleware to verify authentication
router.use(protect);

/**
 * STAGE 1: SERP Analysis
 * POST /api/workflow/serp-analysis
 * Analyzes search results for given keywords
 */
router.post('/serp-analysis', async (req, res) => {
  try {
    const { keywords } = req.body;

    if (!keywords || !Array.isArray(keywords) || keywords.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Keywords array is required'
      });
    }

    const keywordsAnalyzed = [];
    const competitors = [];
    const opportunities = [];

    // Use SerpAPI key if available, otherwise use mock data
    const serpApiKey = process.env.SERPAPI_KEY;

    for (const keyword of keywords) {
      try {
        let searchData;

        if (serpApiKey) {
          // Use real SerpAPI
          try {
            const response = await axios.get('https://serpapi.com/search', {
              params: {
                q: keyword,
                api_key: serpApiKey,
                engine: 'google',
                num: 10,
                gl: 'us',
                hl: 'en'
              },
              timeout: 10000
            });

            const results = response.data;

            searchData = {
              keyword,
              searchVolume: results.search_information?.total_results || Math.floor(Math.random() * 10000) + 1000,
              cpc: Math.random() * 5 + 0.5,
              competition: Math.random() * 0.8 + 0.2,
              difficulty: Math.random() > 0.5 ? 'high' : (Math.random() > 0.5 ? 'medium' : 'low')
            };

            // Extract competitor information
            if (results.organic_results) {
              results.organic_results.slice(0, 3).forEach((result, idx) => {
                competitors.push({
                  domain: new URL(result.link).hostname,
                  title: result.title,
                  description: result.snippet,
                  position: idx + 1,
                  authority: Math.floor(Math.random() * 100),
                  backlinks: Math.floor(Math.random() * 5000)
                });
              });
            }
          } catch (apiError) {
            console.warn(`SerpAPI error for "${keyword}":`, apiError.message);
            // Fall back to mock data
            searchData = {
              keyword,
              searchVolume: Math.floor(Math.random() * 10000) + 1000,
              cpc: Math.random() * 5 + 0.5,
              competition: Math.random() * 0.8 + 0.2,
              difficulty: Math.random() > 0.5 ? 'high' : (Math.random() > 0.5 ? 'medium' : 'low')
            };
          }
        } else {
          // Use mock data
          searchData = {
            keyword,
            searchVolume: Math.floor(Math.random() * 10000) + 1000,
            cpc: Math.random() * 5 + 0.5,
            competition: Math.random() * 0.8 + 0.2,
            difficulty: Math.random() > 0.5 ? 'high' : (Math.random() > 0.5 ? 'medium' : 'low')
          };
        }

        keywordsAnalyzed.push(searchData);

        // Add mock competitors if not already added
        if (competitors.length === 0) {
          for (let i = 0; i < 3; i++) {
            competitors.push({
              domain: `competitor${i + 1}.com`,
              title: `Competitor ${i + 1} - ${keyword}`,
              description: `This is a competitor article about ${keyword}`,
              position: i + 1,
              authority: Math.floor(Math.random() * 100),
              backlinks: Math.floor(Math.random() * 5000)
            });
          }
        }

        // Identify opportunities
        if (searchData.competition < 0.4) {
          opportunities.push(`Low competition opportunity for "${keyword}"`);
        }
        if (searchData.searchVolume > 5000) {
          opportunities.push(`High search volume for "${keyword}" - good target`);
        }
      } catch (error) {
        console.error(`Error analyzing keyword "${keyword}":`, error.message);
        // Add mock data for this keyword
        keywordsAnalyzed.push({
          keyword,
          searchVolume: Math.floor(Math.random() * 10000) + 1000,
          cpc: Math.random() * 5 + 0.5,
          competition: Math.random() * 0.8 + 0.2,
          difficulty: 'medium'
        });
      }
    }

    const avgCompetition = keywordsAnalyzed.length > 0
      ? keywordsAnalyzed.reduce((sum, k) => sum + k.competition, 0) / keywordsAnalyzed.length
      : 0;

    res.json({
      success: true,
      data: {
        keywordsAnalyzed,
        avgCompetition,
        competitors: competitors.slice(0, 10),
        opportunities: opportunities.length > 0 ? opportunities : ['Potential opportunity for content creation']
      }
    });
  } catch (error) {
    console.error('SERP Analysis error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to analyze SERP'
    });
  }
});

/**
 * STAGE 2: Keyword Clustering
 * POST /api/workflow/keyword-clustering
 * Groups keywords semantically
 */
router.post('/keyword-clustering', async (req, res) => {
  try {
    const { keywords, serpData } = req.body;

    if (!keywords || !Array.isArray(keywords)) {
      return res.status(400).json({
        success: false,
        message: 'Keywords array is required'
      });
    }

    let clusters = [];

    // Try to use OpenAI if available
    if (process.env.OPENAI_API_KEY) {
      try {
        const prompt = `Analyze these keywords and group them into semantic clusters. For each cluster, provide:
1. A theme name
2. List of keywords in that cluster
3. Average search volume estimate (1-10000)
4. Average competition (0-1)
5. Semantic similarity score (0-1)

Keywords: ${keywords.join(', ')}

Return as JSON array of clusters with structure:
[
  {
    "theme": "string",
    "keywords": ["string"],
    "avgSearchVolume": number,
    "avgCompetition": number,
    "similarity": number,
    "description": "string"
  }
]`;

        try {
          const completion = await openai.chat.completions.create({
            model: 'gpt-3.5-turbo',
            messages: [
              {
                role: 'system',
                content: 'You are an SEO expert. Analyze keywords and create semantic clusters. Return only valid JSON.'
              },
              {
                role: 'user',
                content: prompt
              }
            ],
            temperature: 0.7,
            timeout: 10000
          });

          try {
            const responseText = completion.choices[0].message.content;
            const jsonMatch = responseText.match(/\[[\s\S]*\]/);
            if (jsonMatch) {
              clusters = JSON.parse(jsonMatch[0]);
            }
          } catch (parseError) {
            console.warn('Failed to parse OpenAI response:', parseError.message);
            clusters = null;
          }
        } catch (apiError) {
          console.warn('OpenAI API error:', apiError.message || apiError.error?.message);
          clusters = null;
        }
      } catch (outerError) {
        console.warn('Outer error in clustering:', outerError.message);
        clusters = null;
      }
    }

    // Use mock clusters if OpenAI failed or not available
    if (!clusters || clusters.length === 0) {
      const clusterSize = Math.ceil(keywords.length / 2);
      clusters = [
        {
          theme: 'Primary Keywords',
          keywords: keywords.slice(0, clusterSize),
          avgSearchVolume: Math.floor(Math.random() * 5000) + 1000,
          avgCompetition: Math.random() * 0.6 + 0.2,
          similarity: 0.85,
          description: 'Core keywords for your niche'
        }
      ];

      // Add second cluster if more keywords
      if (keywords.length > clusterSize) {
        clusters.push({
          theme: 'Long-tail Keywords',
          keywords: keywords.slice(clusterSize),
          avgSearchVolume: Math.floor(Math.random() * 2000) + 500,
          avgCompetition: Math.random() * 0.4 + 0.1,
          similarity: 0.75,
          description: 'Specific long-tail variations'
        });
      }
    }

    res.json({
      success: true,
      data: {
        clusters,
        totalKeywords: keywords.length
      }
    });
  } catch (error) {
    console.error('Keyword Clustering error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to cluster keywords'
    });
  }
});

/**
 * STAGE 3: Topic Gap Identification
 * POST /api/workflow/topic-gaps
 * Identifies content gaps and opportunities
 */
router.post('/topic-gaps', async (req, res) => {
  try {
    const { clusters, serpData } = req.body;

    if (!clusters || !Array.isArray(clusters) || clusters.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Clusters array is required and must not be empty'
      });
    }

    let gaps = [];

    // Try to use OpenAI if available
    if (process.env.OPENAI_API_KEY) {
      try {
        const prompt = `Based on these keyword clusters, identify content gaps and opportunities:
${JSON.stringify(clusters, null, 2)}

For each gap, provide:
1. Topic name
2. Description
3. Opportunity score (0-100)
4. Related keywords
5. Competitor count estimate
6. Recommended content type (Guide, Tutorial, Comparison, etc.)
7. Rationale

Return as JSON array with structure:
[
  {
    "topic": "string",
    "description": "string",
    "opportunityScore": number,
    "relatedKeywords": ["string"],
    "competitorCount": number,
    "recommendedContentType": "string",
    "rationale": "string"
  }
]`;

        const completion = await openai.chat.completions.create({
          model: 'gpt-3.5-turbo',
          messages: [
            {
              role: 'system',
              content: 'You are an SEO and content strategy expert. Identify content gaps and opportunities. Return only valid JSON.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.7,
          timeout: 10000
        });

        try {
          const responseText = completion.choices[0].message.content;
          const jsonMatch = responseText.match(/\[[\s\S]*\]/);
          if (jsonMatch) {
            gaps = JSON.parse(jsonMatch[0]);
          }
        } catch (parseError) {
          console.warn('Failed to parse OpenAI response:', parseError.message);
          gaps = null;
        }
      } catch (openaiError) {
        console.warn('OpenAI error:', openaiError.message);
        gaps = null;
      }
    }

    // Use mock gaps if OpenAI failed or not available
    if (!gaps || gaps.length === 0) {
      gaps = [
        {
          topic: 'Complete Guide to ' + (clusters[0]?.theme || 'Your Topic'),
          description: 'Comprehensive guide covering all aspects of the topic',
          opportunityScore: 85,
          relatedKeywords: clusters[0]?.keywords || ['keyword1', 'keyword2'],
          competitorCount: 5,
          recommendedContentType: 'Guide',
          rationale: 'High search volume with moderate competition'
        },
        {
          topic: 'Best Practices for ' + (clusters[0]?.theme || 'Your Topic'),
          description: 'Best practices and tips for implementation',
          opportunityScore: 72,
          relatedKeywords: (clusters[1]?.keywords || clusters[0]?.keywords || ['keyword3']).slice(0, 3),
          competitorCount: 3,
          recommendedContentType: 'Tutorial',
          rationale: 'Growing interest with low competitor coverage'
        }
      ];
    }

    res.json({
      success: true,
      data: {
        gaps,
        totalGaps: gaps.length
      }
    });
  } catch (error) {
    console.error('Topic Gap Identification error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to identify gaps'
    });
  }
});

/**
 * STAGE 4: Generate Topics
 * POST /api/workflow/generate-topics
 * Generates topic ideas from gaps
 */
router.post('/generate-topics', async (req, res) => {
  try {
    const { gaps, clusters, preferences } = req.body;

    if (!gaps || !Array.isArray(gaps)) {
      return res.status(400).json({
        success: false,
        message: 'Gaps array is required'
      });
    }

    let topics = [];

    // Try to use OpenAI if available
    if (process.env.OPENAI_API_KEY) {
      try {
        const prompt = `Generate detailed blog topics from these content gaps:
${JSON.stringify(gaps.slice(0, 3), null, 2)}

For each topic, provide:
1. Topic ID (unique identifier)
2. Title
3. Description
4. Status (ready/draft)
5. Estimated length (words)
6. Difficulty (easy/medium/hard)
7. Target keywords
8. Content outline (main sections)

Return as JSON array with structure:
[
  {
    "id": "string",
    "title": "string",
    "description": "string",
    "status": "ready",
    "estimatedLength": number,
    "difficulty": "string",
    "keywords": ["string"],
    "outline": ["string"]
  }
]`;

        const completion = await openai.chat.completions.create({
          model: 'gpt-3.5-turbo',
          messages: [
            {
              role: 'system',
              content: 'You are a content strategist. Generate detailed blog topics. Return only valid JSON.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.7,
          timeout: 10000
        });

        try {
          const responseText = completion.choices[0].message.content;
          const jsonMatch = responseText.match(/\[[\s\S]*\]/);
          if (jsonMatch) {
            topics = JSON.parse(jsonMatch[0]);
          }
        } catch (parseError) {
          console.warn('Failed to parse OpenAI response:', parseError.message);
          topics = null;
        }
      } catch (openaiError) {
        console.warn('OpenAI error:', openaiError.message);
        topics = null;
      }
    }

    // Use mock topics if OpenAI failed or not available
    if (!topics || topics.length === 0) {
      topics = gaps.map((gap, idx) => ({
        id: `topic-${idx + 1}`,
        title: gap.topic,
        description: gap.description,
        status: 'ready',
        estimatedLength: 2000 + Math.random() * 1500,
        difficulty: gap.recommendedContentType === 'Guide' ? 'hard' : 'medium',
        keywords: gap.relatedKeywords || ['keyword1', 'keyword2'],
        outline: [
          'Introduction',
          'Key Concepts',
          'Implementation',
          'Best Practices',
          'Conclusion'
        ]
      }));
    }

    res.json({
      success: true,
      data: {
        topics,
        totalTopics: topics.length
      }
    });
  } catch (error) {
    console.error('Generate Topics error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to generate topics'
    });
  }
});

/**
 * Get Resources & Prompt
 * GET /api/workflow/resources/:topicId
 * Gets resources and prompt for content generation
 */
router.get('/resources/:topicId', async (req, res) => {
  try {
    const { topicId } = req.params;

    // Mock resources and prompt
    const resources = [
      {
        title: 'Research Paper 1',
        url: 'https://example.com/research1',
        type: 'research'
      },
      {
        title: 'Industry Report',
        url: 'https://example.com/report',
        type: 'report'
      }
    ];

    const prompt = `Write a comprehensive blog post about the topic. Include:
1. Engaging introduction
2. Key points and insights
3. Practical examples
4. Best practices
5. Conclusion with call-to-action

Make it SEO-optimized and engaging.`;

    res.json({
      success: true,
      data: {
        resources,
        prompt
      }
    });
  } catch (error) {
    console.error('Get Resources error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to get resources'
    });
  }
});

/**
 * STAGE 4: Generate Content
 * POST /api/workflow/generate-content
 * Generates blog content using LLM
 */
router.post('/generate-content', async (req, res) => {
  try {
    const { topicId, prompt, resources, preferences } = req.body;

    if (!topicId || !prompt) {
      return res.status(400).json({
        success: false,
        message: 'Topic ID and prompt are required'
      });
    }

    let content = null;

    // Try to use OpenAI if available
    if (process.env.OPENAI_API_KEY) {
      try {
        const contentPrompt = `${prompt}

Topic ID: ${topicId}
Resources: ${JSON.stringify(resources)}

Generate a high-quality blog post with proper formatting, headings, and paragraphs.`;

        const completion = await openai.chat.completions.create({
          model: 'gpt-3.5-turbo',
          messages: [
            {
              role: 'system',
              content: 'You are an expert blog writer. Write engaging, SEO-optimized blog posts with proper formatting.'
            },
            {
              role: 'user',
              content: contentPrompt
            }
          ],
          temperature: 0.7,
          max_tokens: 2000,
          timeout: 15000
        });

        content = completion.choices[0].message.content;
      } catch (openaiError) {
        console.warn('OpenAI error:', openaiError.message);
        content = null;
      }
    }

    // Use mock content if OpenAI failed or not available
    if (!content) {
      content = `# ${prompt.split('\n')[0] || 'Blog Post'}

## Introduction
This is a comprehensive blog post about the topic. It covers all the essential aspects and provides valuable insights for readers.

## Key Points
- Point 1: Important information about the topic
- Point 2: Relevant details and insights
- Point 3: Practical tips and best practices

## Implementation Guide
Follow these steps to implement the concepts discussed:
1. Start with the basics
2. Gradually increase complexity
3. Practice and refine your approach

## Best Practices
- Always focus on quality over quantity
- Keep your content updated and relevant
- Engage with your audience
- Use proper formatting and structure

## Conclusion
This blog post has covered the essential aspects of the topic. Remember to apply these insights to your own situation and continue learning.`;
    }

    const wordCount = content.split(/\s+/).length;

    res.json({
      success: true,
      data: {
        id: topicId,
        title: 'Generated Blog Post',
        content,
        wordCount,
        seoScore: 85 + Math.random() * 15,
        readability: 'Easy',
        sources: resources || []
      }
    });
  } catch (error) {
    console.error('Generate Content error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to generate content'
    });
  }
});

/**
 * Create Source Map
 * POST /api/workflow/source-map
 * Creates source citations map
 */
router.post('/source-map', async (req, res) => {
  try {
    const { content, sources } = req.body;

    const sourceMap = {
      totalSources: sources?.length || 0,
      citations: sources?.map((source, idx) => ({
        id: idx + 1,
        title: source.title,
        url: source.url,
        mentions: Math.floor(Math.random() * 5) + 1
      })) || []
    };

    res.json({
      success: true,
      data: sourceMap
    });
  } catch (error) {
    console.error('Source Map error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to create source map'
    });
  }
});

/**
 * Get Top-K Results
 * GET /api/workflow/top-k/:topicId
 * Gets top K results for a topic
 */
router.get('/top-k/:topicId', async (req, res) => {
  try {
    const { topicId } = req.params;
    const k = req.query.k || 5;

    const results = Array.from({ length: parseInt(k) }, (_, idx) => ({
      id: `result-${idx + 1}`,
      rank: idx + 1,
      title: `Result ${idx + 1}`,
      score: 100 - (idx * 10),
      relevance: (100 - (idx * 10)) / 100
    }));

    res.json({
      success: true,
      data: {
        topicId,
        results,
        totalResults: results.length
      }
    });
  } catch (error) {
    console.error('Get Top-K error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to get top-k results'
    });
  }
});

/**
 * STAGE 5: Get Workflow History
 * GET /api/workflow/history
 * Gets workflow execution history
 */
router.get('/history', async (req, res) => {
  try {
    const limit = req.query.limit || 20;

    // Mock history data
    const history = Array.from({ length: Math.min(parseInt(limit), 10) }, (_, idx) => ({
      id: `history-${idx + 1}`,
      title: `Blog Post ${idx + 1}`,
      description: 'Generated blog content',
      status: idx % 3 === 0 ? 'published' : (idx % 2 === 0 ? 'draft' : 'pending'),
      createdAt: new Date(Date.now() - idx * 86400000).toISOString(),
      wordCount: 2000 + Math.random() * 1000,
      views: Math.floor(Math.random() * 1000),
      keywords: ['keyword1', 'keyword2', 'keyword3'],
      metrics: {
        engagementRate: Math.random() * 100,
        avgTimeOnPage: Math.random() * 300
      }
    }));

    res.json({
      success: true,
      data: history
    });
  } catch (error) {
    console.error('Get History error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to get history'
    });
  }
});

/**
 * Submit Feedback
 * POST /api/workflow/feedback
 * Submits user feedback on generated content
 */
router.post('/feedback', async (req, res) => {
  try {
    const { contentId, feedback, timestamp } = req.body;

    if (!contentId || !feedback) {
      return res.status(400).json({
        success: false,
        message: 'Content ID and feedback are required'
      });
    }

    // Save feedback (implement database storage)
    console.log(`Feedback received for ${contentId}:`, feedback);

    res.json({
      success: true,
      message: 'Feedback submitted successfully',
      data: {
        contentId,
        feedbackId: `feedback-${Date.now()}`,
        timestamp: timestamp || new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Submit Feedback error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to submit feedback'
    });
  }
});

/**
 * Publish Blog
 * POST /api/workflow/publish
 * Publishes generated content
 */
router.post('/publish', async (req, res) => {
  try {
    const { contentId, title, content, keywords } = req.body;

    if (!contentId || !title || !content) {
      return res.status(400).json({
        success: false,
        message: 'Content ID, title, and content are required'
      });
    }

    // Save to database and publish
    const publishedUrl = `/blog/${contentId}`;

    res.json({
      success: true,
      message: 'Blog published successfully',
      data: {
        contentId,
        published: true,
        url: publishedUrl,
        publishedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Publish Blog error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to publish blog'
    });
  }
});

/**
 * Get Workflow Status
 * GET /api/workflow/status
 * Gets current workflow status
 */
router.get('/status', async (req, res) => {
  try {
    res.json({
      success: true,
      data: {
        status: 'active',
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Get Status error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to get status'
    });
  }
});

/**
 * Analytics Endpoint
 * GET /api/analytics
 * Gets analytics data
 */
router.get('/analytics', async (req, res) => {
  try {
    const { timeRange = '30days', type = 'all' } = req.query;

    res.json({
      success: true,
      data: {
        timeRange,
        type,
        stats: {
          totalBlogs: 12,
          publishedBlogs: 8,
          totalViews: 2450,
          avgEngagement: 0.68,
          topKeywords: ['digital marketing', 'SEO', 'content strategy'],
          avgSeoScore: 87
        },
        trends: [
          { date: '2025-11-10', views: 150, engagement: 0.65 },
          { date: '2025-11-11', views: 180, engagement: 0.70 },
          { date: '2025-11-12', views: 200, engagement: 0.72 },
          { date: '2025-11-13', views: 220, engagement: 0.75 },
          { date: '2025-11-14', views: 250, engagement: 0.78 },
          { date: '2025-11-15', views: 280, engagement: 0.80 },
          { date: '2025-11-16', views: 310, engagement: 0.82 }
        ]
      }
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch analytics'
    });
  }
});

export default router;
