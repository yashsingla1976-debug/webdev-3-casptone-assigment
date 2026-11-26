const express = require('express');
const router = express.Router();
const {
  getPostComments,
  addComment,
  toggleLikeComment,
  deleteComment,
} = require('../controllers/commentController');
const { verifyToken, optionalAuth } = require('../middleware/auth');

router.route('/post/:postId')
  .get(optionalAuth, getPostComments)
  .post(verifyToken, addComment);

router.post('/:id/like', verifyToken, toggleLikeComment);
router.delete('/:id', verifyToken, deleteComment);

module.exports = router;
