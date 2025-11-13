import mongoose from 'mongoose';

const topicGapSchema = new mongoose.Schema(
  {
    topic: {
      type: String,
      required: true,
    },
    description: String,
    keywords: [String],
    gapType: {
      type: String,
      enum: ['content', 'keyword', 'competitor', 'seasonal'],
      required: true,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium',
    },
    opportunityScore: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
    },
    competitorAnalysis: {
      competitorsRanking: [
        {
          domain: String,
          position: Number,
          contentQuality: Number, // 0-100
          contentLength: Number,
        },
      ],
      averageCompetitorScore: Number,
      marketSaturation: Number, // 0-100
    },
    contentSuggestions: [
      {
        title: String,
        contentType: {
          type: String,
          enum: ['blog', 'guide', 'tutorial', 'comparison', 'review'],
        },
        estimatedLength: Number,
        targetKeywords: [String],
        difficulty: {
          type: String,
          enum: ['easy', 'medium', 'hard'],
        },
      },
    ],
    searchData: {
      searchVolume: Number,
      seasonality: [
        {
          month: String,
          volume: Number,
        },
      ],
      relatedQueries: [String],
    },
    userRelevance: {
      industryMatch: Number, // 0-100
      businessGoalAlignment: Number, // 0-100
      resourceRequirement: {
        type: String,
        enum: ['low', 'medium', 'high'],
      },
    },
    embeddings: {
      type: [Number],
      select: false,
    },
    vectorId: {
      type: String,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['identified', 'analyzed', 'planned', 'in_progress', 'completed'],
      default: 'identified',
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
topicGapSchema.index({ userId: 1, opportunityScore: -1 });
topicGapSchema.index({ gapType: 1, priority: 1 });
topicGapSchema.index({ status: 1 });
topicGapSchema.index({ 'userRelevance.industryMatch': -1 });

const TopicGap = mongoose.model('TopicGap', topicGapSchema);

export default TopicGap;
