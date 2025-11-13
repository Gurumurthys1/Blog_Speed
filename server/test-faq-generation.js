import { generateFAQQuestions } from './services/faqGenerator.js';

async function testFAQGeneration() {
  console.log('🧪 Testing FAQ Generation...\n');

  // Test data based on existing company
  const testCompanyData = {
    companyName: 'CloudFlow Technologies',
    industry: 'Software as a Service (SaaS)',
    websiteUrl: 'https://www.cloudflow.io',
    usp: 'CloudFlow offers the most intuitive project management platform with AI-powered automation',
    services: ['Project Management', 'Team Collaboration', 'AI Automation', 'Analytics'],
    targetAudience: 'Small to medium businesses'
  };

  try {
    const faqQuestions = await generateFAQQuestions(testCompanyData);
    
    console.log('✅ FAQ Generation Successful!');
    console.log(`📋 Generated ${faqQuestions.length} questions:\n`);
    
    faqQuestions.forEach((faq, index) => {
      console.log(`${index + 1}. ${faq.question}`);
      console.log(`   Answer: ${faq.answer || '[To be filled by user]'}\n`);
    });
    
    console.log('🎯 Next Steps:');
    console.log('1. Restart your backend server');
    console.log('2. Test the FAQ generation API endpoints');
    console.log('3. Integrate with frontend onboarding form');
    
  } catch (error) {
    console.error('❌ FAQ Generation Failed:', error.message);
  }
}

testFAQGeneration();
