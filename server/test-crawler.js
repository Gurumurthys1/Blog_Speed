import { crawlUrl } from './services/crawler.js';
import { extractEntities } from './services/ner.js';
import { generateEmbedding } from './services/vectorDB.js';

/**
 * Test the crawler functionality
 */
async function testCrawler() {
  console.log('🧪 Testing Crawler Functionality\n');
  console.log('='.repeat(50));

  const testUrl = 'https://www.microsoft.com';
  
  try {
    // Test 1: Crawl URL
    console.log('\n📝 Test 1: Crawling URL...');
    console.log(`URL: ${testUrl}`);
    
    const crawledData = await crawlUrl(testUrl);
    
    console.log('✅ Crawl successful!');
    console.log(`   Title: ${crawledData.title}`);
    console.log(`   Description: ${crawledData.description.substring(0, 100)}...`);
    console.log(`   Content length: ${crawledData.content.length} characters`);
    console.log(`   Services found: ${crawledData.services.length}`);
    
    // Test 2: Extract Entities
    console.log('\n📝 Test 2: Extracting Entities (NER)...');
    
    const entities = extractEntities(crawledData.content);
    
    console.log('✅ Entity extraction successful!');
    console.log(`   Locations: ${entities.locations.slice(0, 3).join(', ') || 'None'}`);
    console.log(`   Organizations: ${entities.organizations.slice(0, 3).join(', ') || 'None'}`);
    console.log(`   Products: ${entities.products.slice(0, 3).join(', ') || 'None'}`);
    console.log(`   Brands: ${entities.brands.slice(0, 3).join(', ') || 'None'}`);
    
    // Test 3: Generate Embeddings
    console.log('\n📝 Test 3: Generating Embeddings...');
    
    const textToEmbed = `${crawledData.title}\n${crawledData.description}\n${crawledData.content.substring(0, 500)}`;
    const embedding = await generateEmbedding(textToEmbed);
    
    console.log('✅ Embedding generation successful!');
    console.log(`   Embedding dimensions: ${embedding.length}`);
    console.log(`   First 5 values: ${embedding.slice(0, 5).map(v => v.toFixed(4)).join(', ')}...`);
    
    // Summary
    console.log('\n' + '='.repeat(50));
    console.log('✅ All tests passed!');
    console.log('\n📊 Summary:');
    console.log(`   ✓ Crawler working`);
    console.log(`   ✓ HTML parsing working`);
    console.log(`   ✓ NER extraction working`);
    console.log(`   ✓ Embedding generation working`);
    console.log('\n🚀 Crawler is ready to use!');
    
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    console.error('\nStack trace:', error.stack);
    process.exit(1);
  }
}

// Run tests
testCrawler();
