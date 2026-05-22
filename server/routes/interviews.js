const express = require('express');
const router = express.Router();
const Interview = require('../models/Interview');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// POST /api/interviews — create new session
router.post('/', protect, async (req, res) => {
  try {
    const { mode, interviewType, level, language, totalQuestions, timeLimitPerQuestion, questions } = req.body;
    const interview = await Interview.create({
      user: req.user._id,
      mode: mode || 'candidate',
      interviewType,
      level,
      language: language || 'en',
      totalQuestions: totalQuestions || 5,
      timeLimitPerQuestion: timeLimitPerQuestion || 180,
      questions: questions || [],
    });
    res.status(201).json({ interview });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/interviews — list user's interviews
router.get('/', protect, async (req, res) => {
  try {
    const { page = 1, limit = 10, status, type } = req.query;
    const query = { user: req.user._id };
    if (status) query.status = status;
    if (type) query.interviewType = type;

    const interviews = await Interview.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    const total = await Interview.countDocuments(query);
    res.json({ interviews, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/interviews/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const interview = await Interview.findOne({ _id: req.params.id, user: req.user._id });
    if (!interview) return res.status(404).json({ error: 'Interview not found.' });
    res.json({ interview });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/interviews/:id — update (add answers, complete, etc.)
router.put('/:id', protect, async (req, res) => {
  try {
    const interview = await Interview.findOne({ _id: req.params.id, user: req.user._id });
    if (!interview) return res.status(404).json({ error: 'Interview not found.' });

    Object.assign(interview, req.body);
    if (req.body.status === 'completed') {
      interview.completedAt = new Date();
      // Update user stats
      await User.findByIdAndUpdate(req.user._id, {
        $inc: {
          'stats.totalInterviews': 1,
          'stats.totalQuestions': interview.questions.length,
        },
        $set: { 'stats.lastInterviewDate': new Date() },
      });
    }
    await interview.save();
    res.json({ interview });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/interviews/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    await Interview.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ message: 'Interview deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
