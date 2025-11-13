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
    // Step 2: Branding & Content
    tone: {
      type: String,
      enum: ['Professional', 'Casual', 'Technical', 'Friendly', 'Authoritative'],
      default: 'Professional',
    },
    preferredKeywords: {
      type: [String],
      default: [],
    },
    language: {
      type: String,
      default: 'English',
    },
    // Step 3: Additional Materials
    brochureUrl: {
      type: String,
    },
    importantDates: [
      {
        date: Date,
        event: String,
        description: String,
      },
    ],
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
