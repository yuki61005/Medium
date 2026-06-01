const router = require('express').Router();
const Article = require('../models/Article');
const auth = require('../middleware/auth');

// Get all articles (For You feed)
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const articles = await Article.find({ isPublished: true })
      .populate('author', 'username avatar')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);
    res.json(articles);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get following feed
router.get('/following', auth, async (req, res) => {
  try {
    const User = require('../models/User');
    const user = await User.findById(req.user.id);
    const articles = await Article.find({
      author: { $in: user.following },
      isPublished: true
    })
      .populate('author', 'username avatar')
      .sort({ createdAt: -1 })
      .limit(20);
    res.json(articles);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Search articles
router.get('/search', async (req, res) => {
  try {
    const { q } = req.query;
    const articles = await Article.find({
      $or: [
        { title: { $regex: q, $options: 'i' } },
        { tags: { $in: [new RegExp(q, 'i')] } }
      ],
      isPublished: true
    }).populate('author', 'username avatar').limit(20);
    res.json(articles);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get trending articles
router.get('/trending', async (req, res) => {
  try {
    const articles = await Article.find({ isPublished: true })
      .populate('author', 'username avatar')
      .sort({ clapCount: -1, createdAt: -1 })
      .limit(10);
    res.json(articles);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single article
router.get('/:id', async (req, res) => {
  try {
    const article = await Article.findById(req.params.id)
      .populate('author', 'username avatar bio followers');
    if (!article) return res.status(404).json({ message: 'Article not found' });
    res.json(article);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create article
router.post('/', auth, async (req, res) => {
  try {
    const { title, subtitle, content, coverImage, tags } = req.body;
    const words = content.split(' ').length;
    const readTime = Math.ceil(words / 200);

    const article = new Article({
      title, subtitle, content, coverImage,
      tags: tags || [],
      author: req.user.id,
      readTime
    });
    await article.save();
    await article.populate('author', 'username avatar');
    res.status(201).json(article);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Clap article
router.post('/:id/clap', auth, async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);
    if (!article) return res.status(404).json({ message: 'Article not found' });

    const alreadyClapped = article.claps.includes(req.user.id);
    if (alreadyClapped) {
      article.claps.pull(req.user.id);
      article.clapCount = Math.max(0, article.clapCount - 1);
    } else {
      article.claps.push(req.user.id);
      article.clapCount += 1;
    }
    await article.save();
    res.json({ clapCount: article.clapCount, clapped: !alreadyClapped });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
