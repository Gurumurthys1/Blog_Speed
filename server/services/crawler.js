import axios from 'axios';
import * as cheerio from 'cheerio';

/**
 * Crawl a URL and extract content and metadata
 * @param {string} url - The URL to crawl
 * @returns {Promise<Object>} - Crawled data including title, content, and metadata
 */
export async function crawlUrl(url) {
  try {
    // Validate URL
    const urlObj = new URL(url);
    if (!['http:', 'https:'].includes(urlObj.protocol)) {
      throw new Error('Invalid URL protocol. Only HTTP and HTTPS are supported.');
    }

    // Fetch the page
    const response = await axios.get(url, {
      timeout: 30000, // Increased to 30 seconds for slower sites
      headers: {
        'User-Agent': 'BlogSpeed-Crawler/1.0 (Educational Purpose)',
      },
      maxRedirects: 5,
    });

    const html = response.data;
    const $ = cheerio.load(html);

    // Remove script, style, and other non-content elements
    $('script, style, nav, footer, header, iframe, noscript').remove();

    // Extract title
    const title =
      $('title').text().trim() ||
      $('meta[property="og:title"]').attr('content') ||
      $('h1').first().text().trim() ||
      'Untitled';

    // Extract description
    const description =
      $('meta[name="description"]').attr('content') ||
      $('meta[property="og:description"]').attr('content') ||
      $('p').first().text().trim().substring(0, 200) ||
      '';

    // Extract main content
    let content = '';
    
    // Try to find main content area
    const mainSelectors = [
      'main',
      'article',
      '[role="main"]',
      '.content',
      '.main-content',
      '#content',
      'body',
    ];

    for (const selector of mainSelectors) {
      const element = $(selector);
      if (element.length > 0) {
        content = element.text();
        break;
      }
    }

    // Clean up content
    content = content
      .replace(/\s+/g, ' ')
      .replace(/\n+/g, '\n')
      .trim();

    // Extract metadata
    const metadata = {
      author:
        $('meta[name="author"]').attr('content') ||
        $('meta[property="article:author"]').attr('content') ||
        '',
      publishDate: $('meta[property="article:published_time"]').attr('content') || null,
      keywords: ($('meta[name="keywords"]').attr('content') || '')
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean),
      ogImage: $('meta[property="og:image"]').attr('content') || '',
      favicon:
        $('link[rel="icon"]').attr('href') ||
        $('link[rel="shortcut icon"]').attr('href') ||
        '',
    };

    // Extract services (look for common service-related patterns)
    const services = extractServices($, content);

    return {
      url,
      title,
      description,
      content,
      metadata,
      services,
      crawledAt: new Date(),
    };
  } catch (error) {
    if (error.code === 'ENOTFOUND') {
      throw new Error('URL not found. Please check the URL and try again.');
    } else if (error.code === 'ETIMEDOUT') {
      throw new Error('Request timed out. The website took too long to respond.');
    } else if (error.response) {
      throw new Error(`Failed to fetch URL: ${error.response.status} ${error.response.statusText}`);
    } else {
      throw new Error(`Crawling failed: ${error.message}`);
    }
  }
}

/**
 * Extract services from page content
 * @param {CheerioAPI} $ - Cheerio instance
 * @param {string} content - Page content
 * @returns {Array<string>} - Extracted services
 */
function extractServices($, content) {
  const services = new Set();

  // Look for service-related sections
  const serviceSelectors = [
    '.services',
    '.service',
    '#services',
    '[class*="service"]',
    '[id*="service"]',
  ];

  serviceSelectors.forEach((selector) => {
    $(selector).each((i, elem) => {
      const text = $(elem).text().trim();
      if (text.length > 5 && text.length < 100) {
        services.add(text);
      }
    });
  });

  // Extract from headings that mention services
  $('h2, h3, h4').each((i, elem) => {
    const text = $(elem).text().trim();
    if (
      text.toLowerCase().includes('service') ||
      text.toLowerCase().includes('offer') ||
      text.toLowerCase().includes('solution')
    ) {
      const nextText = $(elem).next('p, ul, div').text().trim();
      if (nextText.length > 10 && nextText.length < 200) {
        services.add(nextText);
      }
    }
  });

  // Use regex to find service patterns in content
  const servicePatterns = [
    /(?:we offer|we provide|our services include)[:\s]+([^.]+)/gi,
    /(?:services?)[:\s]+([^.]+)/gi,
  ];

  servicePatterns.forEach((pattern) => {
    const matches = content.matchAll(pattern);
    for (const match of matches) {
      if (match[1] && match[1].length < 200) {
        services.add(match[1].trim());
      }
    }
  });

  return Array.from(services).slice(0, 10); // Limit to 10 services
}

/**
 * Normalize text for better processing
 * @param {string} text - Text to normalize
 * @returns {string} - Normalized text
 */
export function normalizeText(text) {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ') // Remove special characters
    .replace(/\s+/g, ' ') // Normalize whitespace
    .trim();
}
