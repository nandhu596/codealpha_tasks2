const Post = require('../models/Post');
const Comment = require('../models/Comment');
const User = require('../models/User');

// @desc    Create a new post
// @route   POST /api/posts
// @access  Private
const createPost = async (req, res) => {
  try {
    const { content, image } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ success: false, message: 'Post content is required' });
    }

    const post = await Post.create({
      author: req.user._id,
      content: content.trim(),
      image: image || '',
      likes: [],
    });

    const populatedPost = await Post.findById(post._id).populate(
      'author',
      'username profileImage bio'
    );

    return res.status(201).json({
      success: true,
      message: 'Post created successfully',
      post: {
        ...populatedPost.toObject(),
        likesCount: 0,
        commentsCount: 0,
        isLiked: false,
      },
    });
  } catch (error) {
    console.error('CreatePost Error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

// @desc    Get posts feed (Home feed: user + following, or Explore feed, or specific User posts)
// @route   GET /api/posts
// @access  Public / Optional Auth
const getPosts = async (req, res) => {
  try {
    const { type, user: userId } = req.query;
    let query = {};

    if (userId) {
      // Specific user's posts
      query = { author: userId };
    } else if (type === 'following' && req.user) {
      // Logged in user + followed users
      const currentUser = await User.findById(req.user._id);
      const followingList = currentUser ? currentUser.following || [] : [];
      query = { author: { $in: [req.user._id, ...followingList] } };
    }
    // If type === 'explore' or default, fetch all posts (sorted newest first)

    const posts = await Post.find(query)
      .sort({ createdAt: -1 })
      .populate('author', 'username profileImage bio');

    // Get comment counts for posts
    const postIds = posts.map((p) => p._id);
    const commentCounts = await Comment.aggregate([
      { $match: { post: { $in: postIds } } },
      { $group: { _id: '$post', count: { $sum: 1 } } },
    ]);

    const commentCountMap = {};
    commentCounts.forEach((item) => {
      commentCountMap[item._id.toString()] = item.count;
    });

    const currentUserId = req.user ? req.user._id.toString() : null;

    const formattedPosts = posts.map((p) => {
      const postObj = p.toObject();
      const likesList = p.likes ? p.likes.map((id) => id.toString()) : [];
      const isLiked = currentUserId ? likesList.includes(currentUserId) : false;

      return {
        ...postObj,
        likesCount: likesList.length,
        commentsCount: commentCountMap[p._id.toString()] || 0,
        isLiked,
      };
    });

    return res.json({
      success: true,
      count: formattedPosts.length,
      posts: formattedPosts,
    });
  } catch (error) {
    console.error('GetPosts Error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

// @desc    Get single post by ID
// @route   GET /api/posts/:id
// @access  Public
const getPostById = async (req, res) => {
  try {
    const { id } = req.params;
    const post = await Post.findById(id).populate('author', 'username profileImage bio');

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const commentsCount = await Comment.countDocuments({ post: post._id });
    const likesList = post.likes ? post.likes.map((l) => l.toString()) : [];
    const currentUserId = req.user ? req.user._id.toString() : null;
    const isLiked = currentUserId ? likesList.includes(currentUserId) : false;

    return res.json({
      success: true,
      post: {
        ...post.toObject(),
        likesCount: likesList.length,
        commentsCount,
        isLiked,
      },
    });
  } catch (error) {
    console.error('GetPostById Error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

// @desc    Delete post
// @route   DELETE /api/posts/:id
// @access  Private (Author only)
const deletePost = async (req, res) => {
  try {
    const { id } = req.params;
    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this post' });
    }

    // Delete post and associated comments
    await Post.findByIdAndDelete(id);
    await Comment.deleteMany({ post: id });

    return res.json({ success: true, message: 'Post deleted successfully' });
  } catch (error) {
    console.error('DeletePost Error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

// @desc    Like a post
// @route   POST /api/posts/:id/like
// @access  Private
const likePost = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const updatedPost = await Post.findByIdAndUpdate(
      id,
      { $addToSet: { likes: userId } },
      { new: true }
    );

    return res.json({
      success: true,
      message: 'Post liked',
      likesCount: updatedPost.likes.length,
      isLiked: true,
    });
  } catch (error) {
    console.error('LikePost Error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

// @desc    Unlike a post
// @route   DELETE /api/posts/:id/like
// @access  Private
const unlikePost = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const updatedPost = await Post.findByIdAndUpdate(
      id,
      { $pull: { likes: userId } },
      { new: true }
    );

    return res.json({
      success: true,
      message: 'Post unliked',
      likesCount: updatedPost.likes.length,
      isLiked: false,
    });
  } catch (error) {
    console.error('UnlikePost Error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

module.exports = {
  createPost,
  getPosts,
  getPostById,
  deletePost,
  likePost,
  unlikePost,
};
