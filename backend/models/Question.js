const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  text: { type: String, required: true },
  type: {
    type: String,
    enum: ['Software Engineering', 'Product Management', 'Data Science', 'General/Behavioral'],
    required: true
  },
  level: {
    type: String,
    enum: ['Junior', 'Mid-level', 'Senior'],
    required: true
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    default: 'Medium'
  },
  tags: [String],
  idealAnswer: { type: String, default: '' },
  translations: {
    ta: String, // Tamil
    hi: String, // Hindi
    fr: String, // French
    es: String, // Spanish
    de: String  // German
  },
  usageCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Question', questionSchema);
