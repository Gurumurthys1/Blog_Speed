import mongoose from 'mongoose';

const keywordClusterSchema = new mongoose.Schema(
  {
    clusterName: {
      type: String,
      required: true,
    },
    primaryKeyword: {
      type: String,
      required: true,
    },
    keywords: [
      {
        keyword: String,
        searchVolume: Number,
        difficulty: Number,
        cpc: Number,
        similarity: Number, // Similarity to primary keyword (0-1)
      },
    ],
    searchIntent: {
      type: String,
      enum: ['informational', 'navigational', 'transactional', 'commercial'],
    },
    topicCategory: String,
    contentGaps: [
      {
        gap: String,
        priority: {
          type: String,
          enum: ['low', 'medium', 'high'],
        },
        opportunity: String,
      },
    ],
    competitorAnalysis: {
      topCompetitors: [String],
      averageDifficulty: Number,
      marketOpportunity: Number, // 0-100 score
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
      enum: ['pending', 'processing', 'completed', 'failed'],
      default: 'pending',
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
keywordClusterSchema.index({ userId: 1, primaryKeyword: 1 });
keywordClusterSchema.index({ topicCategory: 1 });
keywordClusterSchema.index({ 'competitorAnalysis.marketOpportunity': -1 });

const KeywordCluster = mongoose.model('KeywordCluster', keywordClusterSchema);

export default KeywordCluster;
