const router = require('express').Router();
const User = require('../models/User');
const Article = require('../models/Article');
const auth = require('../middleware/auth');

// Get user profile
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get user articles
router.get('/:id/articles', async (req, res) => {
  try {
    const articles = await Article.find({ author: req.params.id, isPublished: true })
      .populate('author', 'username avatar')
      .sort({ createdAt: -1 });
    res.json(articles);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Follow / Unfollow
router.post('/:id/follow', auth, async (req, res) => {
  try {
    if (req.params.id === req.user.id)
      return res.status(400).json({ message: 'Cannot follow yourself' });

    const targetUser = await User.findById(req.params.id);
    const currentUser = await User.findById(req.user.id);

    const isFollowing = currentUser.following.includes(req.params.id);
    if (isFollowing) {
      currentUser.following.pull(req.params.id);
      targetUser.followers.pull(req.user.id);
    } else {
      currentUser.following.push(req.params.id);
      targetUser.followers.push(req.user.id);
    }
    await currentUser.save();
    await targetUser.save();
    res.json({ following: !isFollowing, followerCount: targetUser.followers.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update profile
router.put('/me/update', auth, async (req, res) => {
  try {
    const { username, bio, avatar } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { username, bio, avatar },
      { new: true }
    ).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
