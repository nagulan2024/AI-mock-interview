const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema({
  questionId: { type: mongoose.Schema.Types.ObjectId },
  questionText: String,
  answerText: String,
  language: { type: String, default: 'en' },
  timeTaken: Number, // seconds
  score: { type: Number, min: 0, max: 100 },
  feedback: {
    summary: String,
    strengths: [String],
    improvements: [String],
    idealPoints: [String],
    grade: String,
    sentiment: String
  },
  submittedAt: { type: Date, default: Date.now }
});

const interviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, default: 'Mock Interview Session' },
  type: {
    type: String,
    enum: ['Software Engineering', 'Product Management', 'Data Science', 'General/Behavioral'],
    required: true
  },
  level: {
    type: String,
    enum: ['Junior', 'Mid-level', 'Senior'],
    default: 'Mid-level'
  },
  mode: {
    type: String,
    enum: ['candidate', 'interviewer'],
    default: 'candidate'
  },
  language: { type: String, default: 'en' },
  status: {
    type: String,
    enum: ['in-progress', 'completed', 'abandoned'],
    default: 'in-progress'
  },
  answers: [answerSchema],
  totalQuestions: { type: Number, default: 5 },
  timeLimitPerQuestion: { type: Number, default: 180 },
  overallScore: { type: Number, default: 0 },
  duration: { type: Number, default: 0 }, // total seconds
  completedAt: { type: Date },
  createdAt: { type: Date, default: Date.now }
});

// Compute overall score before save
interviewSchema.pre('save', function(next) {
  if (this.answers && this.answers.length > 0) {
    const scores = this.answers.filter(a => a.score != null).map(a => a.score);
    this.overallScore = scores.length
      ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
      : 0;
  }
  next();
});

module.exports = mongoose.model('Interview', interviewSchema);
