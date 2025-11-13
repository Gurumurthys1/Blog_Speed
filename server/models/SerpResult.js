import mongoose from 'mongoose';

const serpResultSchema = new mongoose.Schema(
  {
    keyword: {
      type: String,
      required: true,
      index: true,
    },
    searchEngine: {
      type: String,
      enum: ['google', 'bing', 'yahoo'],
      default: 'google',
    },
    location: {
      type: String,
      default: 'United States',
    },
    language: {
      type: String,
      default: 'en',
    },
    results: [
      {
        position: Number,
        title: String,
        link: String,
        snippet: String,
        domain: String,
        displayedLink: String,
        date: String,
      },
    ],
    relatedQuestions: [
      {
        question: String,
        snippet: String,
        title: String,
        link: String,
      },
    ],
    searchMetadata: {
      totalResults: String,
      timeTaken: Number,
      searchId: String,
    },
    competitorAnalysis: {
      topDomains: [
        {
          domain: String,
          count: Number,
          positions: [Number],
        },
      ],
      averageContentLength: Number,
      commonKeywords: [String],
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed'],
      default: 'pending',
    },
    error: String,
  },
  {
    timestamps: true,
  }
);

// Indexes for better performance
serpResultSchema.index({ keyword: 1, userId: 1 });
serpResultSchema.index({ status: 1 });
serpResultSchema.index({ createdAt: -1 });

const SerpResult = mongoose.model('SerpResult', serpResultSchema);

export default SerpResult;
