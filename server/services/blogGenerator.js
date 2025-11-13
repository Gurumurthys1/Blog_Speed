import OpenAI from 'openai';
import { searchSimilar } from './vectorDB.js';
import OnboardingData from '../models/OnboardingData.js';
import CrawledData from '../models/CrawledData.js';
import Blog from '../models/Blog.js';

// Initialize OpenAI (only if API key is available)
let openai = null;
if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
}

/**
 * Generate a complete SEO-optimized blog post using RAG and AI
 * @param {string} userId - User ID
 * @param {Object} topicBrief - Topic brief from topic generator
 * @param {Object} options - Generation options
 * @returns {Promise<Object>} - Generated blog post
 */
export async function generateBlogPost(userId, topicBrief, options = {}) {
  try {
    const {
      tone = 'professional',
      targetLength = 2000,
      includeImages = true,
      generateSchema = true,
      saveDraft = true
    } = options;

    console.log(`🤖 Generating blog post: "${topicBrief.title}"`);

    // Step 1: Get user context and brand voice
    const userContext = await getUserContext(userId);
    
    // Step 2: Retrieve relevant content using RAG
    const relevantContent = await retrieveRelevantContent(userId, topicBrief);
    
    // Step 3: Generate SEO-optimized content structure
    const contentStructure = await generateContentStructure(topicBrief, userContext, relevantContent);
    
    // Step 4: Generate the actual blog content
    const blogContent = await generateFullContent(contentStructure, userContext, relevantContent);
    
    // Step 5: Generate SEO metadata
    const seoMetadata = await generateSEOMetadata(blogContent, topicBrief);
    
    // Step 6: Generate schema markup
    const schemaMarkup = generateSchema ? await generateSchemaMarkup(blogContent, seoMetadata, userContext) : null;
    
    // Step 7: Create blog post object
    const blogPost = {
      userId,
      title: blogContent.title,
      slug: generateSlug(blogContent.title),
      content: blogContent.html,
      excerpt: blogContent.excerpt,
      metaTitle: seoMetadata.metaTitle,
      metaDescription: seoMetadata.metaDescription,
      keywords: topicBrief.keywords.primary ? [topicBrief.keywords.primary, ...topicBrief.keywords.secondary] : topicBrief.keywords,
      status: 'draft',
      aiGenerated: true,
      topicSuggested: true,
      schemaMarkup,
      generationMetadata: {
        topicBriefId: topicBrief.id,
        generatedAt: new Date(),
        wordCount: blogContent.wordCount,
        readingTime: Math.ceil(blogContent.wordCount / 200),
        tone: userContext.tone,
        targetKeywords: topicBrief.keywords
      }
    };

    // Step 8: Save as draft if requested
    if (saveDraft) {
      const savedBlog = await Blog.create(blogPost);
      console.log(`✅ Blog post saved as draft: ${savedBlog._id}`);
      return {
        success: true,
        blog: savedBlog,
        generationInsights: {
          relevantSources: relevantContent.sources.length,
          contentSections: contentStructure.sections.length,
          seoScore: calculateSEOScore(blogContent, seoMetadata),
          readabilityScore: calculateReadabilityScore(blogContent.content)
        }
      };
    }

    return {
      success: true,
      blog: blogPost,
      generationInsights: {
        relevantSources: relevantContent.sources.length,
        contentSections: contentStructure.sections.length,
        seoScore: calculateSEOScore(blogContent, seoMetadata),
        readabilityScore: calculateReadabilityScore(blogContent.content)
      }
    };

  } catch (error) {
    console.error('Blog generation error:', error);
    throw new Error(`Failed to generate blog post: ${error.message}`);
  }
}

/**
 * Get comprehensive user context for content generation
 */
async function getUserContext(userId) {
  const onboarding = await OnboardingData.findOne({ userId });
  
  return {
    companyName: onboarding?.companyName || 'Your Company',
    industry: onboarding?.industry || 'Business',
    usp: onboarding?.usp || '',
    services: onboarding?.services || [],
    tone: onboarding?.tone || 'professional',
    targetAudience: onboarding?.channels || [],
    preferredKeywords: onboarding?.preferredKeywords || [],
    language: onboarding?.language || 'English',
    brandVoice: getBrandVoiceDescription(onboarding?.tone),
    businessContext: onboarding?.faqResponses?.slice(0, 3) || []
  };
}

/**
 * Retrieve relevant content using RAG (Retrieval-Augmented Generation)
 */
async function retrieveRelevantContent(userId, topicBrief) {
  try {
    // Create search query from topic brief
    const searchQuery = `${topicBrief.title} ${topicBrief.keywords.primary || topicBrief.keywords[0]} ${topicBrief.keywords.secondary?.join(' ') || ''}`;
    
    // Search for similar content in vector database
    const similarContent = await searchSimilar(searchQuery, {
      topK: 5,
      threshold: 0.7,
      filter: { userId: userId.toString() }
    });

    // Get user's existing content for context
    const userContent = await CrawledData.find({
      crawledBy: userId,
      status: 'completed'
    }).limit(3);

    return {
      vectorResults: similarContent,
      sources: userContent,
      contextualInfo: extractContextualInfo(similarContent, userContent),
      keyInsights: generateKeyInsights(similarContent, topicBrief)
    };
  } catch (error) {
    console.warn('RAG retrieval failed, using fallback:', error.message);
    return {
      vectorResults: [],
      sources: [],
      contextualInfo: 'Limited context available',
      keyInsights: []
    };
  }
}

/**
 * Generate content structure using AI
 */
async function generateContentStructure(topicBrief, userContext, relevantContent) {
  const structurePrompt = `
Create a detailed content structure for a blog post with the following requirements:

TOPIC: ${topicBrief.title}
INDUSTRY: ${userContext.industry}
COMPANY: ${userContext.companyName}
TONE: ${userContext.tone}
TARGET KEYWORDS: ${JSON.stringify(topicBrief.keywords)}
TARGET LENGTH: ${topicBrief.content?.estimatedLength || 2000} words

CONTEXT FROM EXISTING CONTENT:
${relevantContent.contextualInfo}

KEY INSIGHTS TO INCLUDE:
${relevantContent.keyInsights.join('\n')}

Please create a JSON structure with:
1. An engaging title (SEO-optimized)
2. A compelling introduction hook
3. 5-8 main sections with H2 headings
4. 2-3 subsections (H3) for each main section
5. Key points to cover in each section
6. A strong conclusion with CTA
7. FAQ section (3-5 questions)

Focus on providing value to ${userContext.targetAudience.join(', ')} audience in ${userContext.industry} industry.
Incorporate the company's USP: ${userContext.usp}

Return only valid JSON.`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: "You are an expert content strategist and SEO specialist. Create detailed, actionable content structures that drive engagement and conversions."
        },
        {
          role: "user",
          content: structurePrompt
        }
      ],
      temperature: 0.7,
      max_tokens: 2000
    });

    return JSON.parse(response.choices[0].message.content);
  } catch (error) {
    console.warn('AI structure generation failed, using template:', error.message);
    return generateFallbackStructure(topicBrief, userContext);
  }
}

/**
 * Generate the full blog content using AI
 */
async function generateFullContent(contentStructure, userContext, relevantContent) {
  const contentPrompt = `
Write a comprehensive, engaging blog post based on this structure:

${JSON.stringify(contentStructure, null, 2)}

WRITING GUIDELINES:
- Company: ${userContext.companyName}
- Industry: ${userContext.industry}  
- Tone: ${userContext.brandVoice}
- Target Audience: ${userContext.targetAudience.join(', ')}
- Include company USP naturally: ${userContext.usp}

CONTENT REQUIREMENTS:
- Write in ${userContext.language}
- Use ${userContext.tone} tone throughout
- Include relevant examples and case studies
- Add actionable tips and best practices
- Incorporate internal linking opportunities
- Include data and statistics where relevant
- End with a compelling call-to-action

CONTEXT TO REFERENCE:
${relevantContent.contextualInfo}

FORMAT: Return HTML with proper heading tags (h1, h2, h3), paragraphs, lists, and emphasis. Include meta description and excerpt.

Structure the response as JSON:
{
  "title": "Final optimized title",
  "excerpt": "150-character excerpt",
  "html": "Full HTML content",
  "wordCount": number,
  "readingTime": number
}`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system", 
          content: "You are an expert content writer specializing in SEO-optimized, engaging blog posts that drive business results. Write comprehensive, valuable content that establishes authority and trust."
        },
        {
          role: "user",
          content: contentPrompt
        }
      ],
      temperature: 0.8,
      max_tokens: 4000
    });

    const content = JSON.parse(response.choices[0].message.content);
    
    // Calculate reading time
    content.readingTime = Math.ceil(content.wordCount / 200);
    
    return content;
  } catch (error) {
    console.warn('AI content generation failed, using template:', error.message);
    return generateFallbackContent(contentStructure, userContext);
  }
}

/**
 * Generate SEO metadata
 */
async function generateSEOMetadata(blogContent, topicBrief) {
  const seoPrompt = `
Create SEO metadata for this blog post:

TITLE: ${blogContent.title}
PRIMARY KEYWORD: ${topicBrief.keywords.primary || topicBrief.keywords[0]}
SECONDARY KEYWORDS: ${topicBrief.keywords.secondary?.join(', ') || topicBrief.keywords.slice(1).join(', ')}

Generate:
1. Meta title (50-60 characters, include primary keyword)
2. Meta description (150-160 characters, compelling and keyword-rich)
3. Focus keyphrase
4. SEO title variations (3 options)

Return as JSON:
{
  "metaTitle": "string",
  "metaDescription": "string", 
  "focusKeyphrase": "string",
  "titleVariations": ["string", "string", "string"]
}`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are an SEO expert. Create compelling, keyword-optimized metadata that improves search rankings and click-through rates."
        },
        {
          role: "user", 
          content: seoPrompt
        }
      ],
      temperature: 0.5,
      max_tokens: 500
    });

    return JSON.parse(response.choices[0].message.content);
  } catch (error) {
    console.warn('SEO metadata generation failed, using fallback:', error.message);
    return {
      metaTitle: blogContent.title.substring(0, 60),
      metaDescription: blogContent.excerpt || blogContent.title,
      focusKeyphrase: topicBrief.keywords.primary || topicBrief.keywords[0],
      titleVariations: [blogContent.title]
    };
  }
}

/**
 * Generate schema markup for SEO
 */
async function generateSchemaMarkup(blogContent, seoMetadata, userContext) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": blogContent.title,
    "description": seoMetadata.metaDescription,
    "author": {
      "@type": "Organization",
      "name": userContext.companyName
    },
    "publisher": {
      "@type": "Organization", 
      "name": userContext.companyName
    },
    "datePublished": new Date().toISOString(),
    "dateModified": new Date().toISOString(),
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": `https://${userContext.companyName.toLowerCase().replace(/\s+/g, '')}.com/blog/${generateSlug(blogContent.title)}`
    },
    "wordCount": blogContent.wordCount,
    "keywords": seoMetadata.focusKeyphrase,
    "articleSection": userContext.industry,
    "inLanguage": userContext.language.toLowerCase()
  };

  return JSON.stringify(schema, null, 2);
}

/**
 * Helper functions
 */
function generateSlug(title) {
  return title
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/--+/g, '-')
    .trim();
}

function getBrandVoiceDescription(tone) {
  const voices = {
    'professional': 'authoritative, informative, and trustworthy',
    'casual': 'friendly, conversational, and approachable', 
    'technical': 'detailed, precise, and expert-level',
    'friendly': 'warm, helpful, and engaging',
    'authoritative': 'confident, knowledgeable, and decisive'
  };
  return voices[tone] || 'professional and informative';
}

function extractContextualInfo(similarContent, userContent) {
  if (!similarContent.length && !userContent.length) {
    return 'No existing content context available.';
  }
  
  const topics = new Set();
  const keywords = new Set();
  
  [...similarContent, ...userContent].forEach(content => {
    if (content.title) topics.add(content.title);
    if (content.entities?.keywords) {
      content.entities.keywords.forEach(keyword => keywords.add(keyword));
    }
  });
  
  return `Related topics: ${Array.from(topics).slice(0, 3).join(', ')}. Key themes: ${Array.from(keywords).slice(0, 5).join(', ')}.`;
}

function generateKeyInsights(similarContent, topicBrief) {
  const insights = [
    `Focus on ${topicBrief.keywords.primary || topicBrief.keywords[0]} as the primary keyword`,
    'Include actionable tips and real-world examples',
    'Address common pain points in your industry'
  ];
  
  if (similarContent.length > 0) {
    insights.push('Reference existing company content for consistency');
  }
  
  return insights;
}

function generateFallbackStructure(topicBrief, userContext) {
  return {
    title: topicBrief.title,
    introduction: `Engaging introduction about ${topicBrief.keywords.primary || topicBrief.keywords[0]}`,
    sections: [
      {
        heading: `What is ${topicBrief.keywords.primary || topicBrief.keywords[0]}?`,
        subsections: ['Definition and Overview', 'Key Benefits', 'Common Use Cases']
      },
      {
        heading: 'Best Practices and Strategies',
        subsections: ['Implementation Guide', 'Expert Tips', 'Common Mistakes to Avoid']
      },
      {
        heading: `${topicBrief.keywords.primary || topicBrief.keywords[0]} for ${userContext.industry}`,
        subsections: ['Industry-Specific Applications', 'Case Studies', 'ROI Considerations']
      }
    ],
    conclusion: 'Summary and call-to-action',
    faq: [
      `What are the benefits of ${topicBrief.keywords.primary || topicBrief.keywords[0]}?`,
      `How do I get started with ${topicBrief.keywords.primary || topicBrief.keywords[0]}?`,
      `What are common challenges with ${topicBrief.keywords.primary || topicBrief.keywords[0]}?`
    ]
  };
}

function generateFallbackContent(contentStructure, userContext) {
  const title = contentStructure.title;
  const wordCount = 1500;
  
  return {
    title,
    excerpt: `Learn everything you need to know about ${title.toLowerCase()} in this comprehensive guide.`,
    html: `
      <h1>${title}</h1>
      <p>This comprehensive guide covers everything you need to know about ${title.toLowerCase()}.</p>
      <h2>Introduction</h2>
      <p>${contentStructure.introduction}</p>
      ${contentStructure.sections.map(section => `
        <h2>${section.heading}</h2>
        <p>Detailed content about ${section.heading.toLowerCase()}.</p>
        ${section.subsections.map(sub => `
          <h3>${sub}</h3>
          <p>Information about ${sub.toLowerCase()}.</p>
        `).join('')}
      `).join('')}
      <h2>Conclusion</h2>
      <p>${contentStructure.conclusion}</p>
    `,
    wordCount,
    readingTime: Math.ceil(wordCount / 200)
  };
}

function calculateSEOScore(blogContent, seoMetadata) {
  let score = 0;
  
  // Title optimization
  if (seoMetadata.metaTitle.length >= 50 && seoMetadata.metaTitle.length <= 60) score += 20;
  
  // Meta description
  if (seoMetadata.metaDescription.length >= 150 && seoMetadata.metaDescription.length <= 160) score += 20;
  
  // Content length
  if (blogContent.wordCount >= 1500) score += 20;
  
  // Keyword usage
  if (blogContent.html.toLowerCase().includes(seoMetadata.focusKeyphrase.toLowerCase())) score += 20;
  
  // Structure (headings)
  if (blogContent.html.includes('<h2>') && blogContent.html.includes('<h3>')) score += 20;
  
  return Math.min(100, score);
}

function calculateReadabilityScore(content) {
  // Simple readability calculation
  if (!content || typeof content !== 'string') return 50; // Default score for invalid content
  
  const sentences = content.split(/[.!?]+/).length;
  const words = content.split(/\s+/).length;
  const avgWordsPerSentence = words / sentences;
  
  if (avgWordsPerSentence <= 15) return 90;
  if (avgWordsPerSentence <= 20) return 75;
  if (avgWordsPerSentence <= 25) return 60;
  return 45;
}

// generateBlogPost is already exported as a named export above
