const express = require('express');
const router = express.Router();
const {
  getUserById,
  updateUser,
  followUser,
  unfollowUser,
  getFollowers,
  getFollowing,
  getSuggestions,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

// Soft optional auth middleware helper for routes that can return personalized info
const optionalAuth = (req, res, next) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    return protect(req, res, next);
  }
  next();
};

router.get('/suggestions', optionalAuth, getSuggestions);
router.get('/:id', optionalAuth, getUserById);
router.put('/:id', protect, updateUser);
router.post('/:id/follow', protect, followUser);
router.delete('/:id/follow', protect, unfollowUser);
router.get('/:id/followers', getFollowers);
router.get('/:id/following', getFollowing);

module.exports = router;
