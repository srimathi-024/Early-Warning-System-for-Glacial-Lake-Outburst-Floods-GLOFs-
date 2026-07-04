const express = require('express');
const Lake = require('../models/Lake');
const { protect, adminOnly } = require('../middleware/auth');
const router = express.Router();

// GET all lakes
router.get('/', async (req, res) => {
  try {
    const lakes = await Lake.find().sort({ lastUpdated: -1 });
    res.json(lakes);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET single lake
router.get('/:id', async (req, res) => {
  try {
    const lake = await Lake.findById(req.params.id);
    if (!lake) return res.status(404).json({ message: 'Lake not found' });
    res.json(lake);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST create lake (admin)
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const lake = await Lake.create({ ...req.body, lastUpdated: new Date() });
    res.status(201).json(lake);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// PUT update lake (admin)
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const lake = await Lake.findByIdAndUpdate(
      req.params.id,
      { ...req.body, lastUpdated: new Date() },
      { new: true, runValidators: true }
    );
    if (!lake) return res.status(404).json({ message: 'Lake not found' });
    res.json(lake);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// DELETE lake (admin)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const lake = await Lake.findByIdAndDelete(req.params.id);
    if (!lake) return res.status(404).json({ message: 'Lake not found' });
    res.json({ message: 'Lake deleted successfully' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
