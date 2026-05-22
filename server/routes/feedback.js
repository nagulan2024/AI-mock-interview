const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Interview = require('../models/Interview');

// GET /api/feedback/:interviewId — get all feedback for an interview
router.get('/:interviewId', protect, async (req, res) => {
  try {
    const interview = await Interview.findOne({ _id: req.params.interviewId, user: req.user._id });
    if (!interview) return res.status(404).json({ error: 'Not found' });
    const feedbacks = interview.questions.map((q, i) => ({
      index: i,
      question: q.questionText,
      answer: q.userAnswer,
      feedback: q.feedback,
      timeSpent: q.timeSpent,
    }));
    res.json({ feedbacks });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
