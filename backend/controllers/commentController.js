const Comment = require('../models/Comment');
const Post = require('../models/Post');
const Notification = require('../models/Notification');
const { notifyUser, emitNewComment } = require('../socket/socketHandler');

// Helper to build nested comment tree
const buildCommentTree = (comments, currentUserId) => {
  const commentMap = {};
  const rootComments = [];

  // Map each comment object
  comments.forEach((c) => {
    const obj = c.toObject();
    obj.isLiked = currentUserId
      ? c.likes.some((id) => id.toString() === currentUserId.toString())
      : false;
    obj.likesCount = c.likes ? c.likes.length : 0;
    obj.replies = [];
    commentMap[obj._id.toString()] = obj;
  });

  // Assign children to parents
  comments.forEach((c) => {
    const obj = commentMap[c._id.toString()];
    if (obj.parentComment) {
      const parentId = obj.parentComment.toString();
      if (commentMap[parentId]) {
        commentMap[parentId].replies.push(obj);
      } else {
        rootComments.push(obj);
      }
    } else {
      rootComments.push(obj);
    }
  });

  return rootComments;
};

// @desc    Get comments for a post (nested tree structure)
// @route   GET /api/comments/post/:postId
// @access  Public (optionalAuth)
exports.getPostComments = async (req, res, next) => {
  try {
    const comments = await Comment.find({ post: req.params.postId })
      .populate('author', 'name avatar role')
      .sort({ createdAt: 1 });

    const currentUserId = req.user ? req.user._id : null;
    const nestedTree = buildCommentTree(comments, currentUserId);

    res.status(200).json({
      success: true,
      count: comments.length,
      comments: nestedTree,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Add a comment or reply
// @route   POST /api/comments/post/:postId
// @access  Private
exports.addComment = async (req, res, next) => {
  try {
    const { content, parentComment } = req.body;
    const postId = req.params.postId;

    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Comment content cannot be empty',
      });
    }

    const post = await Post.findById(postId).populate('author', 'name');
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    let parent = null;
    if (parentComment) {
      parent = await Comment.findById(parentComment).populate('author', 'name');
      if (!parent) {
        return res.status(404).json({ success: false, message: 'Parent comment not found' });
      }
    }

    const newComment = await Comment.create({
      post: postId,
      author: req.user._id,
      content: content.trim(),
      parentComment: parentComment || null,
    });

    const populated = await Comment.findById(newComment._id).populate(
      'author',
      'name avatar role'
    );

    const commentObj = populated.toObject();
    commentObj.isLiked = false;
    commentObj.likesCount = 0;
    commentObj.replies = [];

    // Broadcast new comment to anyone viewing the post room
    emitNewComment(postId, commentObj);

    // 1. Notify Post Author if not commenting on own post
    if (post.author && post.author._id.toString() !== req.user._id.toString()) {
      const notification = await Notification.create({
        recipient: post.author._id,
        sender: req.user._id,
        type: 'comment',
        post: post._id,
        comment: newComment._id,
        message: `${req.user.name} commented on your post "${post.title.substring(0, 35)}..."`,
      });

      const populatedNotification = await Notification.findById(notification._id)
        .populate('sender', 'name avatar')
        .populate('post', 'title');

      notifyUser(post.author._id, populatedNotification);
    }

    // 2. If this is a reply to another comment, notify the parent comment's author as well
    if (
      parent &&
      parent.author &&
      parent.author._id.toString() !== req.user._id.toString() &&
      parent.author._id.toString() !== (post.author ? post.author._id.toString() : null)
    ) {
      const replyNotification = await Notification.create({
        recipient: parent.author._id,
        sender: req.user._id,
        type: 'comment',
        post: post._id,
        comment: newComment._id,
        message: `${req.user.name} replied to your comment on "${post.title.substring(0, 30)}..."`,
      });

      const populatedReplyNotif = await Notification.findById(replyNotification._id)
        .populate('sender', 'name avatar')
        .populate('post', 'title');

      notifyUser(parent.author._id, populatedReplyNotif);
    }

    res.status(201).json({
      success: true,
      message: 'Comment posted successfully',
      comment: commentObj,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Toggle like on comment
// @route   POST /api/comments/:id/like
// @access  Private
exports.toggleLikeComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    const userId = req.user._id;
    const isLiked = comment.likes.some((id) => id.toString() === userId.toString());

    if (isLiked) {
      comment.likes = comment.likes.filter((id) => id.toString() !== userId.toString());
    } else {
      comment.likes.push(userId);
    }

    await comment.save();

    res.status(200).json({
      success: true,
      isLiked: !isLiked,
      likesCount: comment.likes.length,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete a comment and child replies
// @route   DELETE /api/comments/:id
// @access  Private (Author of comment or post author or Admin)
exports.deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id).populate('post');
    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    const isCommentAuthor = comment.author.toString() === req.user._id.toString();
    const isPostAuthor =
      comment.post && comment.post.author.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'Admin';

    if (!isCommentAuthor && !isPostAuthor && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this comment',
      });
    }

    // Recursively collect all descendant comment IDs
    const getAllDescendantIds = async (parentId) => {
      const children = await Comment.find({ parentComment: parentId });
      let ids = children.map((c) => c._id);
      for (const child of children) {
        const subIds = await getAllDescendantIds(child._id);
        ids = ids.concat(subIds);
      }
      return ids;
    };

    const descendantIds = await getAllDescendantIds(comment._id);
    const allIdsToDelete = [comment._id, ...descendantIds];

    await Comment.deleteMany({ _id: { $in: allIdsToDelete } });
    await Notification.deleteMany({ comment: { $in: allIdsToDelete } });

    res.status(200).json({
      success: true,
      message: 'Comment and replies deleted successfully',
      deletedIds: allIdsToDelete,
    });
  } catch (err) {
    next(err);
  }
};
