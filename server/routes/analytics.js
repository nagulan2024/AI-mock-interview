const express = require('express');
const router = express.Router();
const Interview = require('../models/Interview');
const { protect } = require('../middleware/auth');

// GET /api/analytics/dashboard
router.get('/dashboard', protect, async (req, res) => {
  try {
    const userId = req.user._id;

    const interviews = await Interview.find({ user: userId, status: 'completed' });
    const total = interviews.length;

    if (total === 0) {
      return res.json({
        totalInterviews: 0, averageScore: 0, bestScore: 0,
        totalQuestions: 0, byType: [], recentTrend: [], streak: 0,
      });
    }

    const scores = interviews.map(i => i.overallScore);
    const averageScore = Math.round(scores.reduce((a, b) => a + b, 0) / total);
    const bestScore = Math.max(...scores);

    // By type breakdown
    const typeMap = {};
    interviews.forEach(i => {
      if (!typeMap[i.interviewType]) typeMap[i.interviewType] = { count: 0, totalScore: 0 };
      typeMap[i.interviewType].count++;
      typeMap[i.interviewType].totalScore += i.overallScore;
    });
    const byType = Object.entries(typeMap).map(([type, d]) => ({
      type, count: d.count, avgScore: Math.round(d.totalScore / d.count),
    }));

    // Recent trend (last 10)
    const recent = interviews.sort((a, b) => b.createdAt - a.createdAt).slice(0, 10);
    const recentTrend = recent.reverse().map(i => ({
      date: i.completedAt || i.createdAt,
      score: i.overallScore,
      type: i.interviewType,
    }));

    // Streak
    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const sorted = [...interviews].sort((a, b) => b.completedAt - a.completedAt);
    let checkDate = new Date(today);
    for (const interview of sorted) {
      const d = new Date(interview.completedAt);
      d.setHours(0, 0, 0, 0);
      if (d.getTime() === checkDate.getTime()) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else if (d.getTime() < checkDate.getTime()) break;
    }

    const totalQuestions = interviews.reduce((a, b) => a + b.questions.length, 0);

    res.json({ totalInterviews: total, averageScore, bestScore, totalQuestions, byType, recentTrend, streak });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
