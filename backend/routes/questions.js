const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Question = require('../models/Question');

// Seed questions (dev only)
const seedQuestions = [
  // Software Engineering - Junior
  { text: "Explain the difference between == and === in JavaScript.", type: "Software Engineering", level: "Junior", difficulty: "Easy", tags: ["javascript", "basics"] },
  { text: "What is a REST API? How would you design a simple one?", type: "Software Engineering", level: "Junior", difficulty: "Easy", tags: ["api", "backend"] },
  { text: "Explain the concept of recursion with a practical example.", type: "Software Engineering", level: "Junior", difficulty: "Medium", tags: ["algorithms"] },
  { text: "What is the difference between a stack and a queue?", type: "Software Engineering", level: "Junior", difficulty: "Easy", tags: ["data-structures"] },
  { text: "What are the SOLID principles in software design?", type: "Software Engineering", level: "Junior", difficulty: "Medium", tags: ["design-patterns"] },
  { text: "Explain Big O notation. What's the time complexity of a binary search?", type: "Software Engineering", level: "Junior", difficulty: "Medium", tags: ["algorithms", "complexity"] },
  { text: "How does HTTP work? Describe the request/response cycle.", type: "Software Engineering", level: "Junior", difficulty: "Easy", tags: ["networking"] },
  // Software Engineering - Mid-level
  { text: "How would you design a rate limiting system for an API?", type: "Software Engineering", level: "Mid-level", difficulty: "Medium", tags: ["system-design", "api"] },
  { text: "Walk me through how you'd debug a memory leak in a Node.js application.", type: "Software Engineering", level: "Mid-level", difficulty: "Hard", tags: ["nodejs", "debugging"] },
  { text: "What is eventual consistency and when is it acceptable?", type: "Software Engineering", level: "Mid-level", difficulty: "Hard", tags: ["distributed-systems"] },
  { text: "Explain microservices vs monolithic architecture with trade-offs.", type: "Software Engineering", level: "Mid-level", difficulty: "Medium", tags: ["architecture"] },
  { text: "How would you implement a distributed caching strategy?", type: "Software Engineering", level: "Mid-level", difficulty: "Hard", tags: ["caching", "distributed-systems"] },
  { text: "Describe your approach to code review — what do you look for?", type: "Software Engineering", level: "Mid-level", difficulty: "Medium", tags: ["process", "teamwork"] },
  // Software Engineering - Senior
  { text: "Design a system that handles 10 million daily active users. Walk me through your architecture decisions.", type: "Software Engineering", level: "Senior", difficulty: "Hard", tags: ["system-design", "scalability"] },
  { text: "How would you approach migrating a monolith to microservices without downtime?", type: "Software Engineering", level: "Senior", difficulty: "Hard", tags: ["architecture", "migration"] },
  { text: "Explain CAP theorem and give real-world trade-off examples.", type: "Software Engineering", level: "Senior", difficulty: "Hard", tags: ["distributed-systems"] },
  { text: "Describe how you'd architect a real-time collaborative editing feature (like Google Docs).", type: "Software Engineering", level: "Senior", difficulty: "Hard", tags: ["system-design", "real-time"] },
  // Product Management
  { text: "How would you prioritize features when you have limited engineering resources?", type: "Product Management", level: "Junior", difficulty: "Medium", tags: ["prioritization"] },
  { text: "Tell me about a product you use daily. What would you improve about it?", type: "Product Management", level: "Junior", difficulty: "Easy", tags: ["product-thinking"] },
  { text: "Walk me through how you'd design a recommendation system for an e-commerce platform.", type: "Product Management", level: "Mid-level", difficulty: "Medium", tags: ["design", "e-commerce"] },
  { text: "A key metric drops 20% overnight. How do you diagnose and respond?", type: "Product Management", level: "Mid-level", difficulty: "Hard", tags: ["analytics", "crisis"] },
  { text: "How would you build a go-to-market strategy for entering a new vertical?", type: "Product Management", level: "Senior", difficulty: "Hard", tags: ["strategy", "gtm"] },
  // Data Science
  { text: "Explain the difference between supervised and unsupervised learning.", type: "Data Science", level: "Junior", difficulty: "Easy", tags: ["ml-basics"] },
  { text: "What is overfitting? How do you prevent it?", type: "Data Science", level: "Junior", difficulty: "Medium", tags: ["ml", "model-training"] },
  { text: "How would you handle a heavily imbalanced dataset?", type: "Data Science", level: "Mid-level", difficulty: "Medium", tags: ["data-preprocessing"] },
  { text: "How would you design an A/B test for a new recommendation algorithm?", type: "Data Science", level: "Mid-level", difficulty: "Hard", tags: ["experimentation", "statistics"] },
  { text: "How would you build an end-to-end ML pipeline for production at scale?", type: "Data Science", level: "Senior", difficulty: "Hard", tags: ["mlops", "production"] },
  // Behavioral
  { text: "Tell me about yourself and why you're interested in this role.", type: "General/Behavioral", level: "Junior", difficulty: "Easy", tags: ["intro"] },
  { text: "Describe a challenge you faced and how you overcame it.", type: "General/Behavioral", level: "Junior", difficulty: "Easy", tags: ["problem-solving"] },
  { text: "Describe a time you disagreed with your manager. How did you handle it?", type: "General/Behavioral", level: "Mid-level", difficulty: "Medium", tags: ["conflict", "leadership"] },
  { text: "How do you handle tight deadlines when requirements keep changing?", type: "General/Behavioral", level: "Mid-level", difficulty: "Medium", tags: ["adaptability", "time-management"] },
  { text: "How do you build and maintain high-performing teams?", type: "General/Behavioral", level: "Senior", difficulty: "Hard", tags: ["leadership", "management"] },
  { text: "Tell me about a time you drove significant organizational change.", type: "General/Behavioral", level: "Senior", difficulty: "Hard", tags: ["leadership", "change-management"] },
];

// Seed route (POST /api/questions/seed)
router.post('/seed', async (req, res) => {
  try {
    await Question.deleteMany({});
    await Question.insertMany(seedQuestions);
    res.json({ message: `Seeded ${seedQuestions.length} questions` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get questions
router.get('/', protect, async (req, res) => {
  try {
    const { type, level, limit = 5, shuffle = true } = req.query;
    const filter = {};
    if (type) filter.type = type;
    if (level) filter.level = level;

    let questions = await Question.find(filter);
    if (shuffle === 'true') questions = questions.sort(() => Math.random() - 0.5);
    questions = questions.slice(0, parseInt(limit));

    res.json({ questions });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
