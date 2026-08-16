const Comment = require('../models/Comment');
const Post = require('../models/Post');

// @desc    Add comment to a post
// @route   POST /api/posts/:id/comments
// @access  Private
const addComment = async (req, res) => {
  try {
    const { id } = req.params; // Post ID
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ success: false, message: 'Comment content is required' });
    }

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const comment = await Comment.create({
      post: id,
      author: req.user._id,
      content: content.trim(),
    });

    const populatedComment = await Comment.findById(comment._id).populate(
      'author',
      'username profileImage bio'
    );

    const totalComments = await Comment.countDocuments({ post: id });

    return res.status(201).json({
      success: true,
      message: 'Comment added successfully',
      comment: populatedComment,
      commentsCount: totalComments,
    });
  } catch (error) {
    console.error('AddComment Error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

// @desc    Get comments for a post
// @route   GET /api/posts/:id/comments
// @access  Public
const getComments = async (req, res) => {
  try {
    const { id } = req.params; // Post ID

    const comments = await Comment.find({ post: id })
      .sort({ createdAt: 1 }) // Chronological order
      .populate('author', 'username profileImage bio');

    return res.json({
      success: true,
      count: comments.length,
      comments,
    });
  } catch (error) {
    console.error('GetComments Error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

// @desc    Delete comment
// @route   DELETE /api/comments/:id
// @access  Private (Author only)
const deleteComment = async (req, res) => {
  try {
    const { id } = req.params; // Comment ID
    const comment = await Comment.findById(id);

    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    if (comment.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this comment' });
    }

    const postId = comment.post;
    await Comment.findByIdAndDelete(id);

    const totalComments = await Comment.countDocuments({ post: postId });

    return res.json({
      success: true,
      message: 'Comment deleted successfully',
      commentsCount: totalComments,
    });
  } catch (error) {
    console.error('DeleteComment Error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

module.exports = {
  addComment,
  getComments,
  deleteComment,
};
