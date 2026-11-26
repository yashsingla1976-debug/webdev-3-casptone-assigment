const express = require('express');
const router = express.Router();
const {
  toggleFollow,
  getFollowers,
  getFollowing,
} = require('../controllers/followController');
const { verifyToken } = require('../middleware/auth');

router.post('/:authorId', verifyToken, toggleFollow);
router.get('/:authorId/followers', getFollowers);
router.get('/:authorId/following', getFollowing);

module.exports = router;
