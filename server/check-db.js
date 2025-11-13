import mongoose from 'mongoose';
import dotenv from 'dotenv';
import OnboardingData from './models/OnboardingData.js';
import User from './models/User.js';

// Load environment variables
dotenv.config();

async function checkDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Get all users
    const users = await User.find().select('name email');
    console.log('\n📋 Users in database:');
    users.forEach(user => {
      console.log(`  - ${user.name} (${user.email})`);
    });

    // Get all onboarding data
    const onboardingData = await OnboardingData.find().populate('userId', 'name email');
    console.log('\n🏢 Onboarding Data:');
    
    if (onboardingData.length === 0) {
      console.log('  No onboarding data found');
    } else {
      onboardingData.forEach(data => {
        console.log(`\n  Company: ${data.companyName || 'N/A'}`);
        console.log(`  User: ${data.userId?.name || 'N/A'} (${data.userId?.email || 'N/A'})`);
        console.log(`  Website URL: ${data.websiteUrl || 'NOT SET'}`);
        console.log(`  Industry: ${data.industry || 'N/A'}`);
        console.log(`  Target Audience: ${data.targetAudience || 'N/A'}`);
        console.log(`  Completed: ${data.completed || false}`);
        console.log('  ---');
      });
    }

    await mongoose.disconnect();
    console.log('\n✅ Database check completed');
  } catch (error) {
    console.error('❌ Database check failed:', error);
    process.exit(1);
  }
}

checkDatabase();
