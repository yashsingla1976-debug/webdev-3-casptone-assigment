const express = require('express');
const router = express.Router();
const {
  getUserProfile,
  getUserPosts,
  getAllAuthors,
} = require('../controllers/userController');
const { optionalAuth } = require('../middleware/auth');

router.get('/authors/featured', optionalAuth, getAllAuthors);
router.get('/:id', optionalAuth, getUserProfile);
router.get('/:id/posts', optionalAuth, getUserPosts);

module.exports = router;
