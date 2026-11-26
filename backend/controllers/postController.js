const Post = require('../models/Post');
const Follow = require('../models/Follow');
const Comment = require('../models/Comment');
const Notification = require('../models/Notification');
const { notifyUser, emitPostLike } = require('../socket/socketHandler');

// @desc    Create a new post
// @route   POST /api/posts
// @access  Private (Author, Admin)
exports.createPost = async (req, res, next) => {
  try {
    const { title, content, summary, coverImage, tags, status } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both title and content',
      });
    }

    // Process tags: handle comma separated string or array
    let processedTags = [];
    if (Array.isArray(tags)) {
      processedTags = tags.map((t) => t.trim().toLowerCase()).filter(Boolean);
    } else if (typeof tags === 'string') {
      processedTags = tags
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean);
    }

    const post = await Post.create({
      title,
      content,
      summary,
      coverImage: coverImage || undefined,
      author: req.user._id,
      tags: processedTags,
      status: status || 'published',
    });

    const populatedPost = await Post.findById(post._id).populate(
      'author',
      'name avatar role bio'
    );

    res.status(201).json({
      success: true,
      message: post.status === 'draft' ? 'Draft saved successfully' : 'Post published successfully!',
      post: populatedPost,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all published posts with search & filters
// @route   GET /api/posts
// @access  Public (optionalAuth)
exports.getPosts = async (req, res, next) => {
  try {
    const { search, tag, author, sort, page = 1, limit = 10, status = 'published' } = req.query;

    const query = {};

    // Only allow drafts if requested by owner (handled in userController or specific query with auth)
    if (status === 'draft' && req.user) {
      query.status = 'draft';
      query.author = req.user._id;
    } else {
      query.status = 'published';
    }

    // MongoDB Text Index search on title, content, tags
    if (search && search.trim()) {
      query.$text = { $search: search.trim() };
    }

    // Tag filter
    if (tag) {
      query.tags = tag.toLowerCase().trim();
    }

    // Author filter
    if (author) {
      query.author = author;
    }

    // Sorting
    let sortOption = { createdAt: -1 }; // default newest
    if (sort === 'popular') {
      // Sort by likes array length or views
      sortOption = { views: -1, createdAt: -1 };
    } else if (sort === 'oldest') {
      sortOption = { createdAt: 1 };
    } else if (sort === 'readTime') {
      sortOption = { readTime: 1 };
    }

    // If text search, sort by text score relevance unless specific sort is requested
    if (search && search.trim() && !sort) {
      sortOption = { score: { $meta: 'textScore' } };
    }

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    let mongoQuery = Post.find(query);
    if (search && search.trim() && !sort) {
      mongoQuery = mongoQuery.select({ score: { $meta: 'textScore' } });
    }

    const [posts, total] = await Promise.all([
      mongoQuery
        .populate('author', 'name avatar role')
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum),
      Post.countDocuments(query),
    ]);

    // Attach isLiked for logged in user
    const postsWithLiked = posts.map((post) => {
      const p = post.toObject();
      p.isLiked = req.user
        ? post.likes.some((id) => id.toString() === req.user._id.toString())
        : false;
      p.likesCount = post.likes.length;
      return p;
    });

    res.status(200).json({
      success: true,
      count: postsWithLiked.length,
      total,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      posts: postsWithLiked,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get personalized feed of followed authors
// @route   GET /api/posts/feed
// @access  Private
exports.getPersonalizedFeed = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    // Find all authors current user follows
    const follows = await Follow.find({ follower: req.user._id }).select('following');
    const followingIds = follows.map((f) => f.following);

    let query = {
      status: 'published',
      author: { $in: followingIds },
    };

    let total = await Post.countDocuments(query);
    let isFallback = false;

    // If user follows nobody or followed authors haven't posted yet, provide explore feed
    if (total === 0) {
      query = { status: 'published' };
      total = await Post.countDocuments(query);
      isFallback = true;
    }

    const posts = await Post.find(query)
      .populate('author', 'name avatar role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    const postsWithLiked = posts.map((post) => {
      const p = post.toObject();
      p.isLiked = post.likes.some((id) => id.toString() === req.user._id.toString());
      p.likesCount = post.likes.length;
      return p;
    });

    res.status(200).json({
      success: true,
      count: postsWithLiked.length,
      total,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      isFallback, // informs UI whether feed is from followed authors or suggested
      followingCount: followingIds.length,
      posts: postsWithLiked,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single post by ID (increments view count)
// @route   GET /api/posts/:id
// @access  Public (optionalAuth)
exports.getPostById = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id).populate(
      'author',
      'name avatar bio role website createdAt'
    );

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    // Only author or admin can view draft
    if (post.status === 'draft') {
      const isAuthor = req.user && req.user._id.toString() === post.author._id.toString();
      const isAdmin = req.user && req.user.role === 'Admin';
      if (!isAuthor && !isAdmin) {
        return res.status(403).json({ success: false, message: 'This draft is private' });
      }
    } else {
      // Increment views count safely
      post.views = (post.views || 0) + 1;
      await post.save({ validateBeforeSave: false });
    }

    // Check if user follows author
    let isFollowingAuthor = false;
    if (req.user && post.author) {
      const followRecord = await Follow.findOne({
        follower: req.user._id,
        following: post.author._id,
      });
      isFollowingAuthor = !!followRecord;
    }

    const postObj = post.toObject();
    postObj.isLiked = req.user
      ? post.likes.some((id) => id.toString() === req.user._id.toString())
      : false;
    postObj.likesCount = post.likes.length;
    postObj.isFollowingAuthor = isFollowingAuthor;

    res.status(200).json({
      success: true,
      post: postObj,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update post
// @route   PUT /api/posts/:id
// @access  Private (Author of post or Admin)
exports.updatePost = async (req, res, next) => {
  try {
    let post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const isAuthor = post.author.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'Admin';

    if (!isAuthor && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update this post',
      });
    }

    const { title, content, summary, coverImage, tags, status } = req.body;

    if (title) post.title = title;
    if (content) post.content = content;
    if (summary !== undefined) post.summary = summary;
    if (coverImage !== undefined) post.coverImage = coverImage;
    if (status) post.status = status;

    if (tags) {
      if (Array.isArray(tags)) {
        post.tags = tags.map((t) => t.trim().toLowerCase()).filter(Boolean);
      } else if (typeof tags === 'string') {
        post.tags = tags
          .split(',')
          .map((t) => t.trim().toLowerCase())
          .filter(Boolean);
      }
    }

    await post.save();

    const updated = await Post.findById(post._id).populate(
      'author',
      'name avatar role'
    );

    res.status(200).json({
      success: true,
      message: 'Post updated successfully',
      post: updated,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete post and associated comments
// @route   DELETE /api/posts/:id
// @access  Private (Author of post or Admin)
exports.deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const isAuthor = post.author.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'Admin';

    if (!isAuthor && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this post',
      });
    }

    // Cascade delete all comments and notifications associated with post
    await Promise.all([
      Comment.deleteMany({ post: post._id }),
      Notification.deleteMany({ post: post._id }),
      Post.findByIdAndDelete(post._id),
    ]);

    res.status(200).json({
      success: true,
      message: 'Post and its comments deleted successfully',
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Toggle like on post with real-time notification
// @route   POST /api/posts/:id/like
// @access  Private
exports.toggleLikePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id).populate('author', 'name avatar');
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const userId = req.user._id;
    const isLiked = post.likes.some((id) => id.toString() === userId.toString());

    if (isLiked) {
      // Unlike
      post.likes = post.likes.filter((id) => id.toString() !== userId.toString());
      await post.save();

      // Emit real-time like count update to post room
      emitPostLike(post._id, {
        postId: post._id,
        likesCount: post.likes.length,
        action: 'unliked',
        userId,
      });

      return res.status(200).json({
        success: true,
        isLiked: false,
        likesCount: post.likes.length,
      });
    } else {
      // Like
      post.likes.push(userId);
      await post.save();

      // Emit real-time like count update to post room
      emitPostLike(post._id, {
        postId: post._id,
        likesCount: post.likes.length,
        action: 'liked',
        userId,
      });

      // Send notification to author if not liking own post
      if (post.author && post.author._id.toString() !== userId.toString()) {
        const notification = await Notification.create({
          recipient: post.author._id,
          sender: userId,
          type: 'like',
          post: post._id,
          message: `${req.user.name} liked your post "${post.title.substring(0, 40)}..."`,
        });

        const populatedNotification = await Notification.findById(notification._id)
          .populate('sender', 'name avatar')
          .populate('post', 'title');

        // Real-time socket notification
        notifyUser(post.author._id, populatedNotification);
      }

      return res.status(200).json({
        success: true,
        isLiked: true,
        likesCount: post.likes.length,
      });
    }
  } catch (err) {
    next(err);
  }
};

// @desc    Get all distinct tags
// @route   GET /api/posts/tags/all
// @access  Public
exports.getAllTags = async (req, res, next) => {
  try {
    const tags = await Post.distinct('tags', { status: 'published' });
    res.status(200).json({
      success: true,
      tags: tags.filter(Boolean).sort(),
    });
  } catch (err) {
    next(err);
  }
};
