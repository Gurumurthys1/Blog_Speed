import nlp from 'compromise';
import dates from 'compromise-dates';
import numbers from 'compromise-numbers';

// Extend compromise with plugins
nlp.extend(dates);
nlp.extend(numbers);

/**
 * Extract named entities from text using NLP
 * @param {string} text - Text to analyze
 * @returns {Object} - Extracted entities
 */
export function extractEntities(text) {
  const doc = nlp(text);

  // Extract locations (places, cities, countries)
  const locations = doc
    .places()
    .out('array')
    .filter((loc) => loc.length > 2);

  // Extract organizations/brands
  const organizations = doc
    .organizations()
    .out('array')
    .filter((org) => org.length > 2);

  // Extract person names
  const persons = doc
    .people()
    .out('array')
    .filter((person) => person.length > 2);

  // Extract dates
  const dates = doc
    .dates()
    .out('array')
    .filter((date) => date.length > 2);

  // Extract products (nouns that might be products)
  const products = extractProducts(text);

  // Extract brands using patterns
  const brands = extractBrands(text);

  return {
    locations: [...new Set(locations)].slice(0, 20),
    organizations: [...new Set(organizations)].slice(0, 20),
    persons: [...new Set(persons)].slice(0, 20),
    dates: [...new Set(dates)].slice(0, 10),
    products: [...new Set(products)].slice(0, 20),
    brands: [...new Set([...brands, ...organizations])].slice(0, 20),
  };
}

/**
 * Extract potential product names from text
 * @param {string} text - Text to analyze
 * @returns {Array<string>} - Product names
 */
function extractProducts(text) {
  const products = [];
  const doc = nlp(text);

  // Look for capitalized noun phrases (potential product names)
  const nounPhrases = doc.match('#Noun+').out('array');
  
  nounPhrases.forEach((phrase) => {
    // Filter for likely product names (2-4 words, starts with capital)
    if (
      phrase.length > 3 &&
      phrase.length < 50 &&
      /^[A-Z]/.test(phrase) &&
      phrase.split(' ').length <= 4
    ) {
      products.push(phrase);
    }
  });

  return products;
}

/**
 * Extract brand names using patterns
 * @param {string} text - Text to analyze
 * @returns {Array<string>} - Brand names
 */
function extractBrands(text) {
  const brands = [];

  // Common brand patterns
  const brandPatterns = [
    /\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)\s+(?:Inc|LLC|Ltd|Corp|Corporation|Company)\b/g,
    /\b([A-Z][a-z]+(?:[A-Z][a-z]+)+)\b/g, // CamelCase words
  ];

  brandPatterns.forEach((pattern) => {
    const matches = text.matchAll(pattern);
    for (const match of matches) {
      if (match[1] && match[1].length > 2 && match[1].length < 50) {
        brands.push(match[1]);
      }
    }
  });

  return brands;
}

/**
 * Extract key topics from text
 * @param {string} text - Text to analyze
 * @returns {Array<string>} - Key topics
 */
export function extractTopics(text) {
  const doc = nlp(text);
  
  // Get important terms (nouns and noun phrases)
  const topics = doc
    .topics()
    .out('array')
    .filter((topic) => topic.length > 3);

  return [...new Set(topics)].slice(0, 15);
}

/**
 * Analyze sentiment of text
 * @param {string} text - Text to analyze
 * @returns {Object} - Sentiment analysis
 */
export function analyzeSentiment(text) {
  const doc = nlp(text);
  
  // Count positive and negative words
  const positive = doc.match('#Positive').length;
  const negative = doc.match('#Negative').length;
  
  let sentiment = 'neutral';
  let score = 0;
  
  if (positive > negative) {
    sentiment = 'positive';
    score = (positive - negative) / (positive + negative);
  } else if (negative > positive) {
    sentiment = 'negative';
    score = (negative - positive) / (positive + negative);
  }
  
  return {
    sentiment,
    score: parseFloat(score.toFixed(2)),
    positive,
    negative,
  };
}
