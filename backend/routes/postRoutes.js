const express = require('express');
const router = express.Router();
const {
  createPost,
  getPosts,
  getPersonalizedFeed,
  getPostById,
  updatePost,
  deletePost,
  toggleLikePost,
  getAllTags,
} = require('../controllers/postController');
const { verifyToken, optionalAuth } = require('../middleware/auth');
const { requireAuthor } = require('../middleware/roleCheck');

// Tags and Feed must come before :id route
router.get('/tags/all', getAllTags);
router.get('/feed', verifyToken, getPersonalizedFeed);

router.route('/')
  .get(optionalAuth, getPosts)
  .post(verifyToken, requireAuthor, createPost);

router.route('/:id')
  .get(optionalAuth, getPostById)
  .put(verifyToken, updatePost)
  .delete(verifyToken, deletePost);

router.post('/:id/like', verifyToken, toggleLikePost);

module.exports = router;
