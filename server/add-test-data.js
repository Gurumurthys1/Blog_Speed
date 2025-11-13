import mongoose from 'mongoose';
import dotenv from 'dotenv';
import OnboardingData from './models/OnboardingData.js';
import User from './models/User.js';

// Load environment variables
dotenv.config();

async function addTestData() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Find the user named "Guru"
    const user = await User.findOne({ name: 'Guru' });
    if (!user) {
      console.log('❌ User "Guru" not found');
      return;
    }

    console.log(`📋 Found user: ${user.name} (${user.email})`);

    // Check if onboarding data exists
    let onboardingData = await OnboardingData.findOne({ userId: user._id });
    
    if (onboardingData) {
      console.log('📋 Existing onboarding data found');
      console.log(`   Company: ${onboardingData.companyName}`);
      console.log(`   Website: ${onboardingData.websiteUrl || 'NOT SET'}`);
      
      // Update with website URL if missing
      if (!onboardingData.websiteUrl) {
        onboardingData.websiteUrl = 'https://www.cloudflow.io';
        await onboardingData.save();
        console.log('✅ Added website URL: https://www.cloudflow.io');
      }
    } else {
      // Create new onboarding data
      onboardingData = await OnboardingData.create({
        userId: user._id,
        websiteUrl: 'https://www.cloudflow.io',
        companyName: 'CloudFlow Technologies',
        industry: 'Software as a Service (SaaS)',
        usp: 'CloudFlow offers the most intuitive project management platform with AI-powered automation',
        targetAudience: 'Small to medium businesses',
        tone: 'Professional',
        completed: true
      });
      console.log('✅ Created onboarding data with website URL');
    }

    console.log('\n🎯 Test data ready! Now you can:');
    console.log('1. Go to Companies page in admin');
    console.log('2. Click "Crawl Website" button for Guru\'s company');
    console.log('3. Wait for crawling to complete');
    console.log('4. Click "View Crawl Data" to see results');

    await mongoose.disconnect();
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

addTestData();
