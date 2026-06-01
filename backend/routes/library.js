const router = require('express').Router();
const List = require('../models/List');
const auth = require('../middleware/auth');

// Get my lists
router.get('/', auth, async (req, res) => {
  try {
    const lists = await List.find({ owner: req.user.id })
      .populate('articles', 'title coverImage author')
      .sort({ createdAt: -1 });
    res.json(lists);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create new list
router.post('/', auth, async (req, res) => {
  try {
    const { name, description, isPrivate } = req.body;
    const list = new List({ name, description, isPrivate: isPrivate || false, owner: req.user.id });
    await list.save();
    res.status(201).json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add article to list
router.post('/:listId/add', auth, async (req, res) => {
  try {
    const { articleId } = req.body;
    const list = await List.findOne({ _id: req.params.listId, owner: req.user.id });
    if (!list) return res.status(404).json({ message: 'List not found' });

    if (!list.articles.includes(articleId)) {
      list.articles.push(articleId);
      await list.save();
    }
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Remove article from list
router.delete('/:listId/remove/:articleId', auth, async (req, res) => {
  try {
    const list = await List.findOne({ _id: req.params.listId, owner: req.user.id });
    if (!list) return res.status(404).json({ message: 'List not found' });
    list.articles.pull(req.params.articleId);
    await list.save();
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete list
router.delete('/:listId', auth, async (req, res) => {
  try {
    await List.findOneAndDelete({ _id: req.params.listId, owner: req.user.id });
    res.json({ message: 'List deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
