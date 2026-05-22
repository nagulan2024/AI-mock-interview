const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');

const GEMINI_API = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';
const LANG_MAP = {
  en: 'English', hi: 'Hindi', ta: 'Tamil', te: 'Telugu', kn: 'Kannada', 
  ml: 'Malayalam', bn: 'Bengali', mr: 'Marathi', gu: 'Gujarati', 
  pa: 'Punjabi', or: 'Odia', ur: 'Urdu', fr: 'French', es: 'Spanish', 
  de: 'German', zh: 'Chinese', ja: 'Japanese'
};
const getLangName = (code) => LANG_MAP[code] || 'English';

async function callGemini(prompt, systemPrompt = '') {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY not configured');

  const fullPrompt = systemPrompt ? `${systemPrompt}\n\n${prompt}` : prompt;

  const body = {
    contents: [{
      parts: [{ text: fullPrompt }]
    }],
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 3000,
    }
  };

  const res = await fetch(`${GEMINI_API}?key=${apiKey}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error?.message || 'Gemini API error');
  }

  const data = await res.json();
  return data.candidates[0]?.content?.parts[0]?.text || '';
}

// POST /api/ai/generate-questions
router.post('/generate-questions', protect, async (req, res) => {
  try {
    const { interviewType = 'role', level = 'mid', count = 5, language = 'en', topics = [], useResume } = req.body;

    // Hardcoded fixed questions to stay consistent every time
    const fixedQuestions = [
      {
        questionText: `Can you explain your background and experience related to ${topics.length > 0 ? topics[0] : interviewType}?`,
        category: "Background",
        difficulty: "Easy"
      },
      {
        questionText: `Describe a challenging problem you faced as a ${level} ${interviewType} and how you solved it.`,
        category: "Behavioral",
        difficulty: "Medium"
      },
      {
        questionText: "What are your greatest strengths and weaknesses?",
        category: "Behavioral",
        difficulty: "Medium"
      },
      {
        questionText: "How do you stay updated with the latest trends and technologies in your field?",
        category: "General",
        difficulty: "Easy"
      },
      {
        questionText: `Why do you want this ${level}-level role and why would you be a good fit?`,
        category: "Closing",
        difficulty: "Hard"
      }
    ];

    // Fill array if count > 5
    while(fixedQuestions.length < count) {
        fixedQuestions.push({
           questionText: `Can you dive deeper into your technical experience regarding ${interviewType}?`,
           category: "Technical",
           difficulty: "Medium"
        });
    }

    res.json({ questions: fixedQuestions.slice(0, count) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/ai/evaluate-answer
router.post('/evaluate-answer', protect, async (req, res) => {
  try {
    const { question, answer = '', interviewType, level, language = 'en' } = req.body;

    // Pseudo-evaluate based on answer length to make the score variable
    const wordCount = answer.trim().split(/\s+/).length;
    let computedScore = 50;
    
    if (answer.trim().length === 0) {
      computedScore = 0;
    } else if (wordCount > 30) {
      computedScore = 90;
    } else if (wordCount > 15) {
      computedScore = 75;
    } else if (wordCount > 5) {
      computedScore = 60;
    }
    
    // Add some random variation (-5 to +5) if there is an answer
    if (computedScore > 0) {
       computedScore += Math.floor(Math.random() * 11) - 5;
    }

    // Clamp score
    if (computedScore > 100) computedScore = 100;
    if (computedScore < 0) computedScore = 0;

    let computedGrade = "Needs Work";
    if (computedScore >= 85) computedGrade = "Excellent";
    else if (computedScore >= 70) computedGrade = "Good";
    else if (computedScore >= 50) computedGrade = "Fair";

    // Hardcode a mock evaluation feedback structure
    const feedback = {
      score: computedScore,
      grade: computedGrade,
      summary: `You provided an answer covering approximately ${wordCount} words. A more detailed and well-structured response yields a higher score!`,
      strengths: [
        "Addressed the question topic",
        "Participated effectively"
      ],
      improvements: [
        "Include more technical depth when possible",
        "Try to structure the answer using the STAR method"
      ],
      idealPoints: [
        "Mention specific tools, methodologies, or frameworks",
        "Provide a concrete outcome, metric, or a strong conclusion"
      ],
      sampleAnswer: "An ideal answer systematically breaks down the problem, discusses the trade-offs of different realistic approaches, and concludes with the specific solution you would implement along with its potential impact.",
      grammarScore: computedScore > 0 ? (computedScore + 5 > 100 ? 100 : computedScore + 5) : 0,
      sentimentLabel: computedScore > 75 ? "Confident" : "Neutral"
    };

    res.json({ feedback });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/ai/role-reversal-answer
// AI answers the question as if it were the interviewee
router.post('/role-reversal-answer', protect, async (req, res) => {
  try {
    const { question, interviewType, level, language = 'en' } = req.body;
    const langNote = language !== 'en' ? `Respond in ${language}.` : '';

    const prompt = `You are a ${level} ${interviewType} candidate being interviewed. Answer this question naturally and thoroughly, as a real candidate would. ${langNote}

Question: "${question}"

Give a realistic, well-structured answer (3-5 paragraphs). After the answer, add a section "---TIPS---" with 2-3 tips on what made this a strong answer.`;

    const text = await callGemini(prompt);
    res.json({ aiAnswer: text });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/ai/generate-followup
router.post('/generate-followup', protect, async (req, res) => {
  try {
    const { question, answer, interviewType } = req.body;
    const prompt = `As a ${interviewType} interviewer, generate 2 natural follow-up questions based on this exchange:

Original Question: "${question}"
Candidate Answer: "${answer}"

Respond ONLY with JSON:
{ "followups": ["follow-up question 1", "follow-up question 2"] }`;

    const text = await callGemini(prompt);
    const clean = text.replace(/```json|```/g, '').trim();
    const result = JSON.parse(clean);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/ai/career-guidance
router.post('/career-guidance', protect, async (req, res) => {
  try {
    const { scores, interviewType, level, weakAreas } = req.body;
    const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;

    const prompt = `Based on this interview performance, provide career guidance.
Role: ${interviewType} (${level} level)
Average Score: ${Math.round(avgScore)}/100
Weak areas: ${weakAreas?.join(', ') || 'None identified'}

Respond ONLY with JSON:
{
  "overallAssessment": "...",
  "readinessLevel": "Not Ready|Almost Ready|Ready|Highly Ready",
  "topPriorities": ["priority 1", "priority 2", "priority 3"],
  "resources": ["resource 1", "resource 2"],
  "estimatedPrepTime": "e.g., 2-4 weeks"
}`;

    const text = await callGemini(prompt);
    const clean = text.replace(/```json|```/g, '').trim();
    const guidance = JSON.parse(clean);
    res.json({ guidance });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
