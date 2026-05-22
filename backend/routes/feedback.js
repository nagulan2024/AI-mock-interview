const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const axios = require('axios');

// Generate AI feedback using Anthropic Claude
router.post('/generate', protect, async (req, res) => {
  try {
    const { question, answer, type, level, language } = req.body;

    const langNote = language && language !== 'en'
      ? `The candidate answered in a language other than English. Evaluate the content and quality of their answer.`
      : '';

    const prompt = `You are an expert interviewer for ${type} roles at the ${level} level.
${langNote}

Question: "${question}"

Candidate's Answer: "${answer || '[No answer provided — candidate skipped this question]'}"

Evaluate this interview answer and respond ONLY with valid JSON in this exact format:
{
  "score": <integer 0-100>,
  "grade": "<Excellent|Good|Fair|Needs Work>",
  "summary": "<2-3 sentence honest assessment>",
  "strengths": ["<strength 1>", "<strength 2>"],
  "improvements": ["<specific improvement 1>", "<specific improvement 2>"],
  "idealPoints": ["<key concept that should have been covered 1>", "<key concept 2>", "<key concept 3>"],
  "sentiment": "<Confident|Hesitant|Clear|Vague|Structured|Unstructured>"
}

Be specific, technical, honest, and constructive. No markdown — pure JSON only.`;

    const response = await axios.post('https://api.anthropic.com/v1/messages', {
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      messages: [{ role: 'user', content: prompt }]
    }, {
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      }
    });

    const text = response.data.content.map(b => b.text || '').join('');
    const clean = text.replace(/```json|```/g, '').trim();
    const feedback = JSON.parse(clean);
    res.json({ feedback });
  } catch (err) {
    console.error('AI feedback error:', err.message);
    // Fallback feedback
    const answer = req.body.answer || '';
    const score = answer.length < 50 ? 28 : answer.length < 200 ? 55 : answer.length < 400 ? 68 : 75;
    res.json({
      feedback: {
        score,
        grade: score >= 80 ? 'Good' : score >= 60 ? 'Fair' : 'Needs Work',
        summary: 'Your answer showed some understanding. Adding structure and specific examples would strengthen it.',
        strengths: ['Attempted to answer the question', 'Shows basic familiarity'],
        improvements: ['Add concrete examples using the STAR method', 'Be more specific about tools and techniques'],
        idealPoints: ['Technical depth and examples', 'Structured problem-solving approach', 'Awareness of trade-offs'],
        sentiment: 'Hesitant'
      }
    });
  }
});

// AI generates a question for interviewer mode (role reversal)
router.post('/generate-question', protect, async (req, res) => {
  try {
    const { type, level, previousQuestions = [] } = req.body;

    const prompt = `You are simulating a job candidate being interviewed for a ${type} role at ${level} level.

Generate ONE realistic interview question that a candidate would ask the interviewer. 
Previous questions asked: ${previousQuestions.join('; ') || 'none yet'}

Respond ONLY with JSON: { "question": "<the question text>", "category": "<Company Culture|Role & Growth|Team & Process|Technical Stack|Compensation & Benefits>" }`;

    const response = await axios.post('https://api.anthropic.com/v1/messages', {
      model: 'claude-sonnet-4-20250514',
      max_tokens: 300,
      messages: [{ role: 'user', content: prompt }]
    }, {
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      }
    });

    const text = response.data.content.map(b => b.text || '').join('');
    const clean = text.replace(/```json|```/g, '').trim();
    res.json(JSON.parse(clean));
  } catch (err) {
    res.json({ question: "What does success look like in the first 90 days for this role?", category: "Role & Growth" });
  }
});

module.exports = router;
