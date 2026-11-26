const User = require('../models/User');
const Post = require('../models/Post');
const Follow = require('../models/Follow');

// @desc    Get author public profile by ID
// @route   GET /api/users/:id
// @access  Public (optional auth for follow status)
exports.getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const [followersCount, followingCount, publishedPostsCount] = await Promise.all([
      Follow.countDocuments({ following: user._id }),
      Follow.countDocuments({ follower: user._id }),
      Post.countDocuments({ author: user._id, status: 'published' }),
    ]);

    let isFollowing = false;
    if (req.user) {
      const followRecord = await Follow.findOne({
        follower: req.user._id,
        following: user._id,
      });
      isFollowing = !!followRecord;
    }

    res.status(200).json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        role: user.role,
        bio: user.bio,
        avatar: user.avatar,
        website: user.website,
        createdAt: user.createdAt,
        stats: {
          followersCount,
          followingCount,
          publishedPostsCount,
        },
        isFollowing,
        isSelf: req.user ? req.user._id.toString() === user._id.toString() : false,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get author's posts (published + drafts if owner)
// @route   GET /api/users/:id/posts
// @access  Public (optional auth)
exports.getUserPosts = async (req, res, next) => {
  try {
    const isOwner = req.user && req.user._id.toString() === req.params.id;
    const { status } = req.query;

    const query = { author: req.params.id };

    if (isOwner && status) {
      query.status = status;
    } else if (!isOwner) {
      query.status = 'published';
    }

    const posts = await Post.find(query)
      .populate('author', 'name avatar role')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: posts.length,
      posts,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get list of authors with stats
// @route   GET /api/users/authors/featured
// @access  Public
exports.getAllAuthors = async (req, res, next) => {
  try {
    const authors = await User.find({ role: { $in: ['Author', 'Admin'] } })
      .select('name role bio avatar createdAt')
      .limit(12);

    const authorsWithStats = await Promise.all(
      authors.map(async (author) => {
        const [followersCount, postsCount] = await Promise.all([
          Follow.countDocuments({ following: author._id }),
          Post.countDocuments({ author: author._id, status: 'published' }),
        ]);

        let isFollowing = false;
        if (req.user) {
          const follow = await Follow.findOne({
            follower: req.user._id,
            following: author._id,
          });
          isFollowing = !!follow;
        }

        return {
          ...author.toObject(),
          followersCount,
          postsCount,
          isFollowing,
        };
      })
    );

    res.status(200).json({
      success: true,
      authors: authorsWithStats,
    });
  } catch (err) {
    next(err);
  }
};
