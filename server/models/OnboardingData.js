import mongoose from 'mongoose';

const onboardingDataSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    // Step 1: Basic Information
    websiteUrl: {
      type: String,
      required: [true, 'Website URL is required'],
    },
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
    },
    punchline: {
      type: String,
    },
    industry: {
      type: String,
      required: [true, 'Industry is required'],
    },
    channels: {
      type: [String],
      default: [],
    },
    usp: {
      type: String,
      required: [true, 'USP is required'],
    },
    services: {
      type: [String],
      default: [],
    },
    targetAudience: {
      type: String,
    },
    // Social Media Profiles
    socialProfiles: {
      linkedin: { type: String },
      twitter: { type: String },
      facebook: { type: String },
      instagram: { type: String },
      youtube: { type: String },
    },
    // Brochure and Marketing Materials
    brochureUrl: {
      type: String,
    },
    salesMaterials: [{
      name: String,
      url: String,
      type: String, // 'pdf', 'image', 'document'
    }],
    // Preferred Keywords
    preferredKeywords: {
      type: [String],
      default: [],
    },
    // Language and Localization
    language: {
      type: String,
      default: 'English',
    },
    // Important Dates
    importantDates: [{
      date: String,
      event: String,
    }],
    // Step 2: Branding & Content
    tone: {
      type: String,
      enum: ['Professional', 'Casual', 'Technical', 'Friendly', 'Authoritative'],
      default: 'Professional',
    },
    // Step 4: FAQ Responses (AI-generated questions)
    faqResponses: [
      {
        question: String,
        answer: String,
      },
    ],
    // Completion Status
    completed: {
      type: Boolean,
      default: false,
    },
    currentStep: {
      type: Number,
      default: 1,
      min: 1,
      max: 4,
    },
  },
  {
    timestamps: true,
  }
);

const OnboardingData = mongoose.model('OnboardingData', onboardingDataSchema);

export default OnboardingData;
