import mongoose from 'mongoose';
import dotenv from 'dotenv';
import OnboardingData from './models/OnboardingData.js';
import User from './models/User.js';

// Load environment variables
dotenv.config();

async function fixWebsiteUrls() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Find all users
    const users = await User.find();
    console.log(`📋 Found ${users.length} users`);

    for (const user of users) {
      console.log(`\n👤 Processing user: ${user.name} (${user.email})`);
      
      // Check if onboarding data exists
      let onboardingData = await OnboardingData.findOne({ userId: user._id });
      
      if (onboardingData) {
        console.log(`   📋 Onboarding data exists`);
        console.log(`   🌐 Website URL: ${onboardingData.websiteUrl || 'NOT SET'}`);
        
        // If no website URL, add a default one based on company name
        if (!onboardingData.websiteUrl) {
          let defaultUrl = 'https://example.com';
          
          // Try to create a reasonable URL based on company name
          if (onboardingData.companyName) {
            const cleanName = onboardingData.companyName
              .toLowerCase()
              .replace(/[^a-z0-9]/g, '')
              .substring(0, 20);
            defaultUrl = `https://www.${cleanName}.com`;
          }
          
          onboardingData.websiteUrl = defaultUrl;
          await onboardingData.save();
          console.log(`   ✅ Added website URL: ${defaultUrl}`);
        }
      } else {
        // Create basic onboarding data
        const companyName = user.name.includes('@') ? 
          user.name.split('@')[0].replace(/[^a-zA-Z0-9]/g, ' ').trim() + ' Company' : 
          user.name + ' Company';
          
        onboardingData = await OnboardingData.create({
          userId: user._id,
          websiteUrl: 'https://www.example.com',
          companyName: companyName,
          industry: 'Technology',
          usp: 'We provide excellent services',
          completed: true
        });
        console.log(`   ✅ Created onboarding data with website URL`);
      }
    }

    console.log('\n🎯 Summary:');
    const allOnboarding = await OnboardingData.find().populate('userId', 'name email');
    allOnboarding.forEach(data => {
      console.log(`   - ${data.userId.name}: ${data.websiteUrl}`);
    });

    await mongoose.disconnect();
    console.log('\n✅ Database update completed!');
    console.log('\n📝 Next steps:');
    console.log('1. Restart your backend server');
    console.log('2. Go to Companies page in admin');
    console.log('3. You should now see blue "Crawl Website" buttons');
    console.log('4. Click a button to test crawling');

  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

fixWebsiteUrls();
