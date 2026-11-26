const User = require('../models/User');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Follow = require('../models/Follow');

// @desc    Get system-wide platform statistics
// @route   GET /api/admin/stats
// @access  Private (Admin)
exports.getPlatformStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      readersCount,
      authorsCount,
      adminsCount,
      totalPosts,
      publishedPosts,
      draftPosts,
      totalComments,
      recentUsers,
      recentPosts,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'Reader' }),
      User.countDocuments({ role: 'Author' }),
      User.countDocuments({ role: 'Admin' }),
      Post.countDocuments(),
      Post.countDocuments({ status: 'published' }),
      Post.countDocuments({ status: 'draft' }),
      Comment.countDocuments(),
      User.find().sort({ createdAt: -1 }).limit(5).select('name email role avatar createdAt'),
      Post.find().sort({ createdAt: -1 }).limit(5).populate('author', 'name email').select('title status views createdAt isFeatured'),
    ]);

    // Calculate total likes across all posts
    const postsWithLikes = await Post.find().select('likes');
    const totalLikes = postsWithLikes.reduce((acc, p) => acc + (p.likes ? p.likes.length : 0), 0);

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        roles: {
          readers: readersCount,
          authors: authorsCount,
          admins: adminsCount,
        },
        posts: {
          total: totalPosts,
          published: publishedPosts,
          drafts: draftPosts,
        },
        totalComments,
        totalLikes,
        recentUsers,
        recentPosts,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all users with search and role filter
// @route   GET /api/admin/users
// @access  Private (Admin)
exports.getAllUsers = async (req, res, next) => {
  try {
    const { role, search, page = 1, limit = 20 } = req.query;
    const query = {};

    if (role) {
      query.role = role;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const [users, total] = await Promise.all([
      User.find(query)
        .select('-password')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      User.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      count: users.length,
      total,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      users,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update a user's role
// @route   PUT /api/admin/users/:id/role
// @access  Private (Admin)
exports.updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['Reader', 'Author', 'Admin'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role. Must be Reader, Author, or Admin',
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({
      success: true,
      message: `User role updated to ${role}`,
      user,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete a user and their posts, comments, and follows
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin)
exports.deleteUser = async (req, res, next) => {
  try {
    if (req.user._id.toString() === req.params.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own admin account',
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Cascade remove user's posts, comments, follows
    await Promise.all([
      Post.deleteMany({ author: user._id }),
      Comment.deleteMany({ author: user._id }),
      Follow.deleteMany({ $or: [{ follower: user._id }, { following: user._id }] }),
      User.findByIdAndDelete(user._id),
    ]);

    res.status(200).json({
      success: true,
      message: 'User and all associated data deleted successfully',
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Toggle feature post on homepage
// @route   PUT /api/admin/posts/:id/feature
// @access  Private (Admin)
exports.toggleFeaturePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    post.isFeatured = !post.isFeatured;
    await post.save();

    res.status(200).json({
      success: true,
      message: post.isFeatured ? 'Post featured on homepage' : 'Post unfeatured',
      isFeatured: post.isFeatured,
    });
  } catch (err) {
    next(err);
  }
};
