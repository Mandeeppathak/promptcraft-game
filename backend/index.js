const express = require('express');
const cors = require('cors');
const { OpenAI } = require('openai');
const app = express();

app.use(cors());
app.use(express.json());

const apiKey = process.env.OPENAI_API_KEY;
const openai = apiKey ? new OpenAI({ apiKey }) : null;

const requireOpenAI = (res) => {
  if (!openai) {
    res.status(503).json({
      error: 'OpenAI integration is not configured',
      message: 'Set OPENAI_API_KEY before using AI-generated evaluations.'
    });
    return false;
  }
  return true;
};

// In-memory storage (replace with database in production)
let leaderboard = [];
let challenges = {
  'guess-prompt': {
    beginner: [
      {
        id: 1,
        output: "The sky is blue because of Rayleigh scattering.",
        correctPrompt: "Explain why the sky is blue in one sentence.",
        options: [
          "Explain why the sky is blue in one sentence.",
          "What color is the sky?",
          "Tell me about the atmosphere.",
          "Describe weather patterns."
        ]
      },
      {
        id: 2,
        output: "To make a paper airplane: 1. Fold paper in half lengthwise 2. Unfold 3. Fold top corners to center 4. Fold in half again 5. Create wings by folding each side down",
        correctPrompt: "Give me step-by-step instructions to make a paper airplane.",
        options: [
          "Give me step-by-step instructions to make a paper airplane.",
          "How do you fold paper?",
          "What are the steps to make origami?",
          "Tell me about paper crafts."
        ]
      }
    ],
    intermediate: [
      {
        id: 3,
        output: "Here's a Python function to calculate fibonacci numbers:\n\ndef fibonacci(n):\n    if n <= 1:\n        return n\n    return fibonacci(n-1) + fibonacci(n-2)",
        correctPrompt: "Write a Python function to calculate fibonacci numbers using recursion.",
        options: [
          "Write a Python function to calculate fibonacci numbers using recursion.",
          "Show me a Python function.",
          "How do you code in Python?",
          "Create a mathematical function."
        ]
      }
    ],
    expert: [
      {
        id: 4,
        output: "The time complexity analysis:\n- Best case: O(n log n) when pivot divides array evenly\n- Average case: O(n log n) with random pivot selection\n- Worst case: O(n²) when pivot is always smallest/largest\n- Space complexity: O(log n) for recursion stack",
        correctPrompt: "Analyze the time and space complexity of quicksort algorithm in detail.",
        options: [
          "Analyze the time and space complexity of quicksort algorithm in detail.",
          "What is quicksort?",
          "Explain algorithm complexity.",
          "Tell me about sorting algorithms."
        ]
      }
    ]
  },
  'craft-prompt': {
    beginner: [
      {
        id: 1,
        targetOutput: "Recipe: Chocolate Chip Cookies\n\nIngredients:\n- 2 cups flour\n- 1 cup butter\n- 1/2 cup sugar\n- 1 cup chocolate chips\n\nInstructions:\n1. Mix ingredients\n2. Bake at 350°F for 12 minutes",
        hint: "Ask for a simple recipe format",
        keywords: ["recipe", "ingredients", "instructions", "chocolate chip cookies"]
      }
    ],
    intermediate: [
      {
        id: 2,
        targetOutput: "# Project Setup Guide\n\n## Prerequisites\n- Node.js 16+\n- Git\n\n## Installation\n```bash\nnpm install\nnpm start\n```\n\n## Configuration\nCreate .env file with required variables",
        hint: "Ask for documentation in markdown format",
        keywords: ["guide", "setup", "markdown", "documentation", "installation"]
      }
    ],
    expert: [
      {
        id: 3,
        targetOutput: "```python\nclass BinarySearchTree:\n    def __init__(self):\n        self.root = None\n    \n    def insert(self, value):\n        if not self.root:\n            self.root = TreeNode(value)\n        else:\n            self._insert_recursive(self.root, value)\n```",
        hint: "Request a data structure implementation",
        keywords: ["class", "binary search tree", "python", "implementation", "data structure"]
      }
    ]
  }
};

// API Routes
app.get('/', (req, res) => {
  res.json({ message: 'PromptCraft API is running', status: 'active' });
});

// Get challenge by game mode and level
app.get('/api/challenge/:gameMode/:level', (req, res) => {
  const { gameMode, level } = req.params;
  
  if (!challenges[gameMode] || !challenges[gameMode][level]) {
    return res.status(404).json({ error: 'Challenge not found' });
  }
  
  const levelChallenges = challenges[gameMode][level];
  const randomChallenge = levelChallenges[Math.floor(Math.random() * levelChallenges.length)];
  
  res.json(randomChallenge);
});

// Evaluate answer for guess-prompt mode
app.post('/api/evaluate/guess-prompt', (req, res) => {
  const { challengeId, selectedAnswer, gameMode, level } = req.body;

  if (!challengeId || !selectedAnswer || !gameMode || !level) {
    return res.status(400).json({
      error: 'Missing required fields',
      required: ['challengeId', 'selectedAnswer', 'gameMode', 'level']
    });
  }
  
  // Find the challenge
  const levelChallenges = challenges[gameMode]?.[level];
  if (!levelChallenges) {
    return res.status(404).json({ error: 'Challenge not found' });
  }
  const challenge = levelChallenges.find(c => c.id === challengeId);
  
  if (!challenge) {
    return res.status(404).json({ error: 'Challenge not found' });
  }
  
  const isCorrect = selectedAnswer === challenge.correctPrompt;
  const score = isCorrect ? 100 : 0;
  
  res.json({
    correct: isCorrect,
    score: score,
    correctAnswer: challenge.correctPrompt,
    feedback: isCorrect ? 'Excellent! You identified the correct prompt!' : 'Not quite right. The correct prompt was more specific.'
  });
});

// Evaluate answer for craft-prompt mode using GPT-4
app.post('/api/evaluate/craft-prompt', async (req, res) => {
  const { challengeId, userPrompt, gameMode, level } = req.body;

  if (!challengeId || !userPrompt || !gameMode || !level) {
    return res.status(400).json({
      error: 'Missing required fields',
      required: ['challengeId', 'userPrompt', 'gameMode', 'level']
    });
  }

  if (!requireOpenAI(res)) return;
  
  try {
    // Find the challenge
    const levelChallenges = challenges[gameMode][level];
    const challenge = levelChallenges.find(c => c.id === challengeId);
    
    if (!challenge) {
      return res.status(404).json({ error: 'Challenge not found' });
    }
    
    // Use GPT-4 to evaluate if the user's prompt would produce similar output
    const evaluationPrompt = `
Evaluate if this user prompt would likely produce output similar to the target:

User Prompt: "${userPrompt}"
Target Output: "${challenge.targetOutput}"

Consider:
1. Would the user prompt generate similar content?
2. Does it ask for the right format/structure?
3. Does it include necessary keywords?

Respond with a JSON object:
{
  "score": (0-100),
  "correct": (true/false),
  "feedback": "detailed explanation",
  "suggestions": "how to improve"
}
`;
    
    const completion = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [{ role: "user", content: evaluationPrompt }],
      temperature: 0.3
    });
    
    const evaluation = JSON.parse(completion.choices[0].message.content);
    
    res.json(evaluation);
    
  } catch (error) {
    console.error('GPT-4 evaluation error:', error);
    
    // Fallback evaluation based on keywords
    const levelChallenges = challenges[gameMode][level];
    const challenge = levelChallenges.find(c => c.id === challengeId);
    
    const userPromptLower = userPrompt.toLowerCase();
    const keywordMatches = challenge.keywords.filter(keyword => 
      userPromptLower.includes(keyword.toLowerCase())
    ).length;
    
    const score = Math.min(100, (keywordMatches / challenge.keywords.length) * 100);
    const isCorrect = score >= 60;
    
    res.json({
      correct: isCorrect,
      score: Math.round(score),
      feedback: isCorrect ? 
        'Good job! Your prompt covers the key elements needed.' : 
        `Try including more specific keywords like: ${challenge.keywords.join(', ')}`,
      suggestions: `Hint: ${challenge.hint}`
    });
  }
});

// Generate new challenge using GPT-4
app.post('/api/generate-challenge', async (req, res) => {
  const { gameMode, level, topic } = req.body;

  if (!gameMode || !level || !topic) {
    return res.status(400).json({
      error: 'Missing required fields',
      required: ['gameMode', 'level', 'topic']
    });
  }

  if (!requireOpenAI(res)) return;
  
  try {
    let generationPrompt = '';
    
    if (gameMode === 'guess-prompt') {
      generationPrompt = `
Create a "guess the prompt" challenge for ${level} level about ${topic}.

Generate:
1. An AI output (response)
2. The correct prompt that would generate that output
3. 3 incorrect but plausible alternative prompts

Format as JSON:
{
  "output": "the AI response",
  "correctPrompt": "the correct prompt",
  "options": ["correct prompt", "wrong option 1", "wrong option 2", "wrong option 3"]
}
`;
    } else if (gameMode === 'craft-prompt') {
      generationPrompt = `
Create a "craft the prompt" challenge for ${level} level about ${topic}.

Generate:
1. A target output that an AI should produce
2. A hint for the user
3. Key keywords that should be in a good prompt

Format as JSON:
{
  "targetOutput": "the desired AI output",
  "hint": "helpful hint for user",
  "keywords": ["key", "words", "to", "include"]
}
`;
    }
    
    const completion = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [{ role: "user", content: generationPrompt }],
      temperature: 0.7
    });
    
    const newChallenge = JSON.parse(completion.choices[0].message.content);
    newChallenge.id = Date.now(); // Simple ID generation
    
    // Add to challenges (in production, save to database)
    if (!challenges[gameMode]) challenges[gameMode] = {};
    if (!challenges[gameMode][level]) challenges[gameMode][level] = [];
    challenges[gameMode][level].push(newChallenge);
    
    res.json(newChallenge);
    
  } catch (error) {
    console.error('Challenge generation error:', error);
    res.status(500).json({ error: 'Failed to generate challenge' });
  }
});

// Leaderboard endpoints
app.get('/api/leaderboard', (req, res) => {
  const sortedLeaderboard = leaderboard
    .sort((a, b) => b.totalScore - a.totalScore)
    .slice(0, 10); // Top 10
  
  res.json(sortedLeaderboard);
});

app.post('/api/leaderboard', (req, res) => {
  const { playerName, score, gameMode, level } = req.body;
  
  // Find existing player or create new
  let player = leaderboard.find(p => p.name === playerName);
  
  if (player) {
    player.totalScore += score;
    player.gamesPlayed += 1;
    player.lastPlayed = new Date().toISOString();
  } else {
    player = {
      name: playerName,
      totalScore: score,
      gamesPlayed: 1,
      lastPlayed: new Date().toISOString(),
      joinedAt: new Date().toISOString()
    };
    leaderboard.push(player);
  }
  
  res.json({ success: true, player });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    challenges: Object.keys(challenges).length,
    leaderboard: leaderboard.length
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🎯 PromptCraft API running on port ${PORT}`);
  console.log(`📊 Loaded ${Object.keys(challenges).length} game modes`);
  console.log(`🏆 Leaderboard has ${leaderboard.length} players`);
});
