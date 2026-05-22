const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  questionText: { type: String, required: true },
  category: String,
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'] },
  language: { type: String, default: 'en' },
  userAnswer: { type: String, default: '' },
  aiAnswer: { type: String, default: '' }, // for role-reversal
  timeSpent: { type: Number, default: 0 }, // seconds
  skipped: { type: Boolean, default: false },
  feedback: {
    score: { type: Number, min: 0, max: 100 },
    grade: String,
    summary: String,
    strengths: [String],
    improvements: [String],
    idealPoints: [String],
    grammarScore: Number,
    sentimentLabel: String,
  },
});

const interviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  mode: { type: String, enum: ['candidate', 'interviewer', 'practice'], default: 'candidate' },
  interviewType: {
    type: String,
    enum: ['Software Engineering', 'Product Management', 'Data Science', 'General/Behavioral', 'HR'],
    required: true,
  },
  level: { type: String, enum: ['Junior', 'Mid-level', 'Senior'], required: true },
  language: { type: String, default: 'en' },
  totalQuestions: { type: Number, default: 5 },
  timeLimitPerQuestion: { type: Number, default: 180 }, // seconds
  questions: [questionSchema],

  status: { type: String, enum: ['in-progress', 'completed', 'abandoned'], default: 'in-progress' },
  overallScore: { type: Number, default: 0 },
  totalTimeSpent: { type: Number, default: 0 },
  completedAt: Date,
  createdAt: { type: Date, default: Date.now },
});

// Calculate overall score on save
interviewSchema.pre('save', function (next) {
  if (this.questions && this.questions.length > 0) {
    const scored = this.questions.filter(q => q.feedback && q.feedback.score != null);
    if (scored.length > 0) {
      this.overallScore = Math.round(scored.reduce((a, b) => a + b.feedback.score, 0) / scored.length);
    }
  }
  next();
});

module.exports = mongoose.model('Interview', interviewSchema);
