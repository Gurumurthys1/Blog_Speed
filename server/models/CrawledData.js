import mongoose from 'mongoose';

const crawledDataSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: true,
      unique: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
    },
    content: {
      type: String,
      required: false,
      default: '',
    },
    metadata: {
      author: String,
      publishDate: Date,
      keywords: [String],
      ogImage: String,
      favicon: String,
    },
    entities: {
      locations: [String],
      brands: [String],
      products: [String],
      organizations: [String],
      persons: [String],
      dates: [String],
    },
    services: [String],
    embeddings: {
      type: [Number],
      select: false, // Don't return embeddings by default
    },
    vectorId: {
      type: String,
      index: true,
    },
    status: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed'],
      default: 'pending',
    },
    error: String,
    crawledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster searches
crawledDataSchema.index({ url: 1, crawledBy: 1 });
crawledDataSchema.index({ status: 1 });
crawledDataSchema.index({ 'entities.locations': 1 });
crawledDataSchema.index({ 'entities.brands': 1 });

const CrawledData = mongoose.model('CrawledData', crawledDataSchema);

export default CrawledData;
