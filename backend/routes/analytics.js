const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Interview = require('../models/Interview');

// Get user analytics dashboard
router.get('/dashboard', protect, async (req, res) => {
  try {
    const userId = req.user._id;

    const [completed, inProgress, abandoned] = await Promise.all([
      Interview.find({ user: userId, status: 'completed' }),
      Interview.countDocuments({ user: userId, status: 'in-progress' }),
      Interview.countDocuments({ user: userId, status: 'abandoned' })
    ]);

    // Score trend (last 10 completed)
    const scoreTrend = completed.slice(-10).map(i => ({
      date: i.completedAt,
      score: i.overallScore,
      type: i.type
    }));

    // Performance by type
    const byType = {};
    completed.forEach(i => {
      if (!byType[i.type]) byType[i.type] = { total: 0, count: 0 };
      byType[i.type].total += i.overallScore;
      byType[i.type].count++;
    });
    const performanceByType = Object.entries(byType).map(([type, d]) => ({
      type,
      avgScore: Math.round(d.total / d.count),
      count: d.count
    }));

    // Recent interviews
    const recentInterviews = await Interview.find({ user: userId, status: 'completed' })
      .sort({ completedAt: -1 }).limit(5);

    // Strengths & weaknesses from answers
    const allAnswers = completed.flatMap(i => i.answers);
    const avgScore = completed.length
      ? Math.round(completed.reduce((s, i) => s + i.overallScore, 0) / completed.length)
      : 0;

    // Score distribution
    const distribution = { '0-40': 0, '41-60': 0, '61-80': 0, '81-100': 0 };
    completed.forEach(i => {
      if (i.overallScore <= 40) distribution['0-40']++;
      else if (i.overallScore <= 60) distribution['41-60']++;
      else if (i.overallScore <= 80) distribution['61-80']++;
      else distribution['81-100']++;
    });

    res.json({
      summary: {
        totalCompleted: completed.length,
        inProgress,
        abandoned,
        averageScore: avgScore,
        bestScore: completed.length ? Math.max(...completed.map(i => i.overallScore)) : 0,
        totalAnswers: allAnswers.length
      },
      scoreTrend,
      performanceByType,
      recentInterviews,
      distribution
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
