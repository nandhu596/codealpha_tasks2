const User = require('../models/User');

// @desc    Get user profile by ID or username
// @route   GET /api/users/:id
// @access  Public / Optional Auth
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    let user;

    // Check if id is valid ObjectId or search by username
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      user = await User.findById(id).select('-password');
    } else {
      user = await User.findOne({ username: id }).select('-password');
    }

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const isFollowing = req.user
      ? user.followers.some((f) => f.toString() === req.user._id.toString())
      : false;

    return res.json({
      success: true,
      user: {
        id: user._id,
        _id: user._id,
        username: user.username,
        email: user.email,
        profileImage: user.profileImage,
        bio: user.bio,
        followersCount: user.followers ? user.followers.length : 0,
        followingCount: user.following ? user.following.length : 0,
        isFollowing,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error('GetUserById Error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

// @desc    Update user profile
// @route   PUT /api/users/:id
// @access  Private (Own profile)
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { username, bio, profileImage } = req.body;

    if (req.user._id.toString() !== id) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this profile' });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Check if username is being changed to an existing one
    if (username && username !== user.username) {
      const existingUser = await User.findOne({ username });
      if (existingUser) {
        return res.status(400).json({ success: false, message: 'Username is already taken' });
      }
      user.username = username;
    }

    if (bio !== undefined) user.bio = bio;
    if (profileImage !== undefined) user.profileImage = profileImage;

    await user.save();

    return res.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        _id: user._id,
        username: user.username,
        email: user.email,
        profileImage: user.profileImage,
        bio: user.bio,
        followersCount: user.followers ? user.followers.length : 0,
        followingCount: user.following ? user.following.length : 0,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error('UpdateUser Error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

// @desc    Follow a user
// @route   POST /api/users/:id/follow
// @access  Private
const followUser = async (req, res) => {
  try {
    const { id } = req.params; // Target user to follow
    const currentUserId = req.user._id;

    if (id === currentUserId.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot follow yourself' });
    }

    const targetUser = await User.findById(id);
    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'User to follow not found' });
    }

    // Add targetUser to currentUser's following array
    await User.findByIdAndUpdate(currentUserId, {
      $addToSet: { following: id },
    });

    // Add currentUser to targetUser's followers array
    const updatedTarget = await User.findByIdAndUpdate(
      id,
      { $addToSet: { followers: currentUserId } },
      { new: true }
    );

    return res.json({
      success: true,
      message: `Now following @${targetUser.username}`,
      followersCount: updatedTarget.followers.length,
      isFollowing: true,
    });
  } catch (error) {
    console.error('FollowUser Error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

// @desc    Unfollow a user
// @route   DELETE /api/users/:id/follow
// @access  Private
const unfollowUser = async (req, res) => {
  try {
    const { id } = req.params; // Target user to unfollow
    const currentUserId = req.user._id;

    const targetUser = await User.findById(id);
    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'User to unfollow not found' });
    }

    // Remove targetUser from currentUser's following array
    await User.findByIdAndUpdate(currentUserId, {
      $pull: { following: id },
    });

    // Remove currentUser from targetUser's followers array
    const updatedTarget = await User.findByIdAndUpdate(
      id,
      { $pull: { followers: currentUserId } },
      { new: true }
    );

    return res.json({
      success: true,
      message: `Unfollowed @${targetUser.username}`,
      followersCount: updatedTarget.followers.length,
      isFollowing: false,
    });
  } catch (error) {
    console.error('UnfollowUser Error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

// @desc    Get user followers
// @route   GET /api/users/:id/followers
// @access  Public
const getFollowers = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id).populate('followers', 'username profileImage bio');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    return res.json({
      success: true,
      count: user.followers.length,
      followers: user.followers,
    });
  } catch (error) {
    console.error('GetFollowers Error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

// @desc    Get user following
// @route   GET /api/users/:id/following
// @access  Public
const getFollowing = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id).populate('following', 'username profileImage bio');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    return res.json({
      success: true,
      count: user.following.length,
      following: user.following,
    });
  } catch (error) {
    console.error('GetFollowing Error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

// @desc    Get suggestions for users to follow
// @route   GET /api/users/suggestions
// @access  Private / Public
const getSuggestions = async (req, res) => {
  try {
    const currentUserId = req.user ? req.user._id : null;
    let query = {};

    if (currentUserId) {
      const currentUser = await User.findById(currentUserId);
      const excludedIds = [currentUserId, ...(currentUser.following || [])];
      query = { _id: { $nin: excludedIds } };
    }

    const suggestions = await User.find(query)
      .select('username profileImage bio followers')
      .limit(5);

    const formatted = suggestions.map((u) => ({
      _id: u._id,
      id: u._id,
      username: u.username,
      profileImage: u.profileImage,
      bio: u.bio,
      followersCount: u.followers ? u.followers.length : 0,
    }));

    return res.json({
      success: true,
      suggestions: formatted,
    });
  } catch (error) {
    console.error('GetSuggestions Error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

module.exports = {
  getUserById,
  updateUser,
  followUser,
  unfollowUser,
  getFollowers,
  getFollowing,
  getSuggestions,
};
