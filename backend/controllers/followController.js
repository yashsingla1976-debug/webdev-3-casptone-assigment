const Follow = require('../models/Follow');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { notifyUser } = require('../socket/socketHandler');

// @desc    Toggle follow/unfollow an author
// @route   POST /api/follow/:authorId
// @access  Private
exports.toggleFollow = async (req, res, next) => {
  try {
    const authorId = req.params.authorId;
    const currentUserId = req.user._id;

    if (authorId.toString() === currentUserId.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot follow yourself',
      });
    }

    const targetUser = await User.findById(authorId);
    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const existingFollow = await Follow.findOne({
      follower: currentUserId,
      following: authorId,
    });

    if (existingFollow) {
      // Unfollow
      await Follow.findByIdAndDelete(existingFollow._id);

      const followersCount = await Follow.countDocuments({ following: authorId });

      return res.status(200).json({
        success: true,
        isFollowing: false,
        message: `Unfollowed ${targetUser.name}`,
        followersCount,
      });
    } else {
      // Follow
      await Follow.create({
        follower: currentUserId,
        following: authorId,
      });

      const followersCount = await Follow.countDocuments({ following: authorId });

      // Create notification
      const notification = await Notification.create({
        recipient: authorId,
        sender: currentUserId,
        type: 'follow',
        message: `${req.user.name} started following you!`,
      });

      const populatedNotification = await Notification.findById(notification._id).populate(
        'sender',
        'name avatar'
      );

      // Real-time notification
      notifyUser(authorId, populatedNotification);

      return res.status(200).json({
        success: true,
        isFollowing: true,
        message: `Now following ${targetUser.name}`,
        followersCount,
      });
    }
  } catch (err) {
    next(err);
  }
};

// @desc    Get author's followers
// @route   GET /api/follow/:authorId/followers
// @access  Public
exports.getFollowers = async (req, res, next) => {
  try {
    const followers = await Follow.find({ following: req.params.authorId })
      .populate('follower', 'name avatar bio role')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: followers.length,
      followers: followers.map((f) => f.follower),
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get authors followed by user
// @route   GET /api/follow/:authorId/following
// @access  Public
exports.getFollowing = async (req, res, next) => {
  try {
    const following = await Follow.find({ follower: req.params.authorId })
      .populate('following', 'name avatar bio role')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: following.length,
      following: following.map((f) => f.following),
    });
  } catch (err) {
    next(err);
  }
};
