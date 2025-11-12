import { Pinecone } from '@pinecone-database/pinecone';
import axios from 'axios';

let pineconeClient = null;
let pineconeIndex = null;

/**
 * Initialize Pinecone client
 */
export async function initPinecone() {
  if (!process.env.PINECONE_API_KEY) {
    console.warn('⚠️  Pinecone API key not found. Vector DB features will be disabled.');
    return null;
  }

  try {
    pineconeClient = new Pinecone({
      apiKey: process.env.PINECONE_API_KEY,
    });

    // Get or create index
    const indexName = process.env.PINECONE_INDEX || 'blogspeed';
    pineconeIndex = pineconeClient.index(indexName);

    console.log('✅ Pinecone initialized successfully');
    return pineconeIndex;
  } catch (error) {
    console.error('❌ Failed to initialize Pinecone:', error.message);
    return null;
  }
}

/**
 * Generate embeddings using OpenAI API
 * @param {string} text - Text to embed
 * @returns {Promise<Array<number>>} - Embedding vector
 */
export async function generateEmbedding(text) {
  // Check if OpenAI API key is available
  if (!process.env.OPENAI_API_KEY) {
    console.warn('⚠️  OpenAI API key not found. Using mock embeddings.');
    return generateMockEmbedding(text);
  }

  try {
    const response = await axios.post(
      'https://api.openai.com/v1/embeddings',
      {
        model: 'text-embedding-3-small',
        input: text.substring(0, 8000), // Limit text length
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data.data[0].embedding;
  } catch (error) {
    console.error('❌ Failed to generate embedding:', error.message);
    // Fallback to mock embedding
    return generateMockEmbedding(text);
  }
}

/**
 * Generate mock embedding for development/testing
 * @param {string} text - Text to embed
 * @returns {Array<number>} - Mock embedding vector (1536 dimensions)
 */
function generateMockEmbedding(text) {
  // Create a deterministic mock embedding based on text
  const dimension = 1536; // OpenAI embedding dimension
  const embedding = [];
  
  // Use text hash to generate consistent values
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = ((hash << 5) - hash) + text.charCodeAt(i);
    hash = hash & hash;
  }
  
  // Generate pseudo-random values based on hash
  for (let i = 0; i < dimension; i++) {
    const seed = (hash + i) * 2654435761;
    embedding.push((Math.sin(seed) * 10000) % 1);
  }
  
  return embedding;
}

/**
 * Store embedding in Pinecone
 * @param {string} id - Unique ID for the vector
 * @param {Array<number>} embedding - Embedding vector
 * @param {Object} metadata - Metadata to store with the vector
 * @returns {Promise<boolean>} - Success status
 */
export async function storeEmbedding(id, embedding, metadata) {
  if (!pineconeIndex) {
    console.warn('⚠️  Pinecone not initialized. Skipping vector storage.');
    return false;
  }

  try {
    await pineconeIndex.upsert([
      {
        id,
        values: embedding,
        metadata: {
          ...metadata,
          timestamp: Date.now(),
        },
      },
    ]);

    console.log(`✅ Stored embedding for ID: ${id}`);
    return true;
  } catch (error) {
    console.error('❌ Failed to store embedding:', error.message);
    return false;
  }
}

/**
 * Search for similar vectors
 * @param {Array<number>} queryEmbedding - Query embedding vector
 * @param {number} topK - Number of results to return
 * @param {Object} filter - Metadata filter
 * @returns {Promise<Array>} - Similar vectors with metadata
 */
export async function searchSimilar(queryEmbedding, topK = 5, filter = {}) {
  if (!pineconeIndex) {
    console.warn('⚠️  Pinecone not initialized. Returning empty results.');
    return [];
  }

  try {
    const results = await pineconeIndex.query({
      vector: queryEmbedding,
      topK,
      includeMetadata: true,
      filter,
    });

    return results.matches || [];
  } catch (error) {
    console.error('❌ Failed to search vectors:', error.message);
    return [];
  }
}

/**
 * Delete vector from Pinecone
 * @param {string} id - Vector ID to delete
 * @returns {Promise<boolean>} - Success status
 */
export async function deleteVector(id) {
  if (!pineconeIndex) {
    return false;
  }

  try {
    await pineconeIndex.deleteOne(id);
    console.log(`✅ Deleted vector: ${id}`);
    return true;
  } catch (error) {
    console.error('❌ Failed to delete vector:', error.message);
    return false;
  }
}

/**
 * Process text and store in vector database
 * @param {string} id - Unique ID
 * @param {string} text - Text to process
 * @param {Object} metadata - Additional metadata
 * @returns {Promise<Object>} - Processing result
 */
export async function processAndStore(id, text, metadata = {}) {
  try {
    // Generate embedding
    const embedding = await generateEmbedding(text);

    // Store in vector DB
    const stored = await storeEmbedding(id, embedding, metadata);

    return {
      success: stored,
      embedding,
      vectorId: id,
    };
  } catch (error) {
    console.error('❌ Failed to process and store:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
}
