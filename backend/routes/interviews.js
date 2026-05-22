const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Interview = require('../models/Interview');
const User = require('../models/User');

// Create new interview session
router.post('/', protect, async (req, res) => {
  try {
    const { type, level, mode, language, totalQuestions, timeLimitPerQuestion } = req.body;
    const interview = await Interview.create({
      user: req.user._id,
      type, level, mode: mode || 'candidate',
      language: language || 'en',
      totalQuestions: totalQuestions || 5,
      timeLimitPerQuestion: timeLimitPerQuestion || 180,
      title: `${type} - ${level} Interview`
    });
    res.status(201).json({ interview });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all interviews for user
router.get('/', protect, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const filter = { user: req.user._id };
    if (status) filter.status = status;

    const interviews = await Interview.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    const total = await Interview.countDocuments(filter);

    res.json({ interviews, total, pages: Math.ceil(total / limit), currentPage: page });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single interview
router.get('/:id', protect, async (req, res) => {
  try {
    const interview = await Interview.findOne({ _id: req.params.id, user: req.user._id });
    if (!interview) return res.status(404).json({ message: 'Interview not found' });
    res.json({ interview });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Submit an answer
router.post('/:id/answer', protect, async (req, res) => {
  try {
    const interview = await Interview.findOne({ _id: req.params.id, user: req.user._id });
    if (!interview) return res.status(404).json({ message: 'Interview not found' });

    const { questionText, answerText, language, timeTaken, score, feedback, questionId } = req.body;
    interview.answers.push({ questionId, questionText, answerText, language, timeTaken, score, feedback });
    await interview.save();

    res.json({ interview });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Complete interview
router.put('/:id/complete', protect, async (req, res) => {
  try {
    const interview = await Interview.findOne({ _id: req.params.id, user: req.user._id });
    if (!interview) return res.status(404).json({ message: 'Interview not found' });

    interview.status = 'completed';
    interview.completedAt = new Date();
    interview.duration = req.body.duration || 0;
    await interview.save();

    // Update user stats
    const allCompleted = await Interview.find({ user: req.user._id, status: 'completed' });
    const avgScore = allCompleted.length
      ? Math.round(allCompleted.reduce((s, i) => s + i.overallScore, 0) / allCompleted.length)
      : 0;

    await User.findByIdAndUpdate(req.user._id, {
      totalInterviews: allCompleted.length,
      averageScore: avgScore
    });

    res.json({ interview });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete interview
router.delete('/:id', protect, async (req, res) => {
  try {
    await Interview.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ message: 'Interview deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
