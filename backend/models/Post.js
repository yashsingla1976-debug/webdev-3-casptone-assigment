const mongoose = require('mongoose');

const postSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a post title'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    content: {
      type: String,
      required: [true, 'Please provide post content'],
    },
    summary: {
      type: String,
      trim: true,
      maxlength: [400, 'Summary cannot exceed 400 characters'],
    },
    coverImage: {
      type: String,
      default: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=1200&auto=format&fit=crop&q=80',
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    tags: [
      {
        type: String,
        trim: true,
        lowercase: true,
      },
    ],
    status: {
      type: String,
      enum: ['draft', 'published'],
      default: 'published',
    },
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    readTime: {
      type: Number,
      default: 1, // in minutes
    },
    views: {
      type: Number,
      default: 0,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual for like count
postSchema.virtual('likesCount').get(function () {
  return this.likes ? this.likes.length : 0;
});

// Auto-calculate read time and summary before saving
postSchema.pre('save', function () {
  if (this.isModified('content')) {
    // Average reading speed: 200 words per minute
    const words = (this.content || '').trim().split(/\s+/).length;
    this.readTime = Math.max(1, Math.ceil(words / 200));

    // Auto-generate summary if not provided
    if (!this.summary) {
      const stripped = (this.content || '').replace(/[#*`_~\[\]]/g, '').trim();
      this.summary = stripped.length > 180 ? stripped.substring(0, 177) + '...' : stripped;
    }
  }
});

// MongoDB Text Index for title, content, and tags
postSchema.index(
  {
    title: 'text',
    content: 'text',
    tags: 'text',
  },
  {
    weights: {
      title: 10,
      tags: 5,
      content: 1,
    },
    name: 'PostTextIndex',
  }
);

// Secondary indexes for feed, author, and status queries
postSchema.index({ status: 1, createdAt: -1 });
postSchema.index({ author: 1, status: 1 });
postSchema.index({ tags: 1 });

module.exports = mongoose.model('Post', postSchema);
