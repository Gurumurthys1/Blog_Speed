import mongoose from 'mongoose';

const blogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Blog title is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    content: {
      type: String,
      required: [true, 'Blog content is required'],
    },
    excerpt: {
      type: String,
      maxlength: 300,
    },
    coverImage: {
      type: String,
    },
    status: {
      type: String,
      enum: ['draft', 'scheduled', 'published', 'archived'],
      default: 'draft',
    },
    // SEO Fields
    metaTitle: {
      type: String,
    },
    metaDescription: {
      type: String,
      maxlength: 160,
    },
    keywords: {
      type: [String],
      default: [],
    },
    // Scheduling
    publishedAt: {
      type: Date,
    },
    scheduledFor: {
      type: Date,
    },
    // Analytics
    views: {
      type: Number,
      default: 0,
    },
    impressions: {
      type: Number,
      default: 0,
    },
    ctr: {
      type: Number,
      default: 0,
    },
    // AI Generation Metadata
    aiGenerated: {
      type: Boolean,
      default: true,
    },
    topicSuggested: {
      type: Boolean,
      default: false,
    },
    // Enhanced AI metadata
    generationMetadata: {
      topicBriefId: String,
      generatedAt: Date,
      wordCount: Number,
      readingTime: Number,
      tone: String,
      targetKeywords: [String],
      seoScore: Number,
      readabilityScore: Number
    },
    // Schema markup for SEO
    schemaMarkup: {
      type: String, // JSON-LD schema
    },
    // Cover image metadata
    coverImageAlt: String,
    socialImages: {
      facebook: String,
      twitter: String,
      linkedin: String,
      instagram: String
    },
    // Publishing metadata
    publishingNotes: String,
    lastEditedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
  },
  {
    timestamps: true,
  }
);

// Create slug from title
blogSchema.pre('save', function (next) {
  if (this.isModified('title')) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/--+/g, '-')
      .trim();
  }
  next();
});

const Blog = mongoose.model('Blog', blogSchema);

export default Blog;
