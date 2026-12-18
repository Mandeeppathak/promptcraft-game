import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';

const API_BASE_URL = (process.env.REACT_APP_API_URL || 'http://localhost:5000').replace(/\/$/, '');

const App = () => {
  const [currentScreen, setCurrentScreen] = useState('menu');
  const [gameMode, setGameMode] = useState(null);
  const [level, setLevel] = useState('beginner');
  const [score, setScore] = useState(0);
  const [currentChallenge, setCurrentChallenge] = useState(null);
  const [userAnswer, setUserAnswer] = useState('');
  const [feedback, setFeedback] = useState('');
  const [leaderboard, setLeaderboard] = useState([]);

  // Game modes configuration
  const gameModes = {
    'guess-prompt': {
      title: 'Guess the Prompt',
      description: 'See AI output, guess the prompt that created it'
    },
    'craft-prompt': {
      title: 'Craft the Prompt', 
      description: 'Create a prompt to achieve the target output'
    },
    'compare-prompts': {
      title: 'Which Prompt is Better?',
      description: 'Compare two prompts and choose the better one'
    }
  };

  const levels = ['beginner', 'intermediate', 'expert'];

  // Sample challenges (will be replaced with API calls)
  const sampleChallenges = {
    'guess-prompt': {
      beginner: {
        output: "The sky is blue because of Rayleigh scattering.",
        correctPrompt: "Explain why the sky is blue in one sentence.",
        options: [
          "Explain why the sky is blue in one sentence.",
          "What color is the sky?",
          "Tell me about the atmosphere.",
          "Describe weather patterns."
        ]
      }
    },
    'craft-prompt': {
      beginner: {
        targetOutput: "Recipe: Chocolate Chip Cookies\n\nIngredients:\n- 2 cups flour\n- 1 cup butter\n- 1/2 cup sugar\n- 1 cup chocolate chips\n\nInstructions:\n1. Mix ingredients\n2. Bake at 350°F for 12 minutes",
        hint: "Ask for a simple recipe format"
      }
    }
  };

  const startGame = (mode) => {
    setGameMode(mode);
    setCurrentScreen('game');
    loadChallenge(mode, level);
  };

  const loadChallenge = async (mode, difficulty) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/challenge/${mode}/${difficulty}`);
      const challenge = await response.json();
      setCurrentChallenge(challenge);
    } catch (error) {
      console.error('Failed to load challenge:', error);
      // Fallback to sample challenges
      if (sampleChallenges[mode] && sampleChallenges[mode][difficulty]) {
        setCurrentChallenge(sampleChallenges[mode][difficulty]);
      }
    }
    setUserAnswer('');
    setFeedback('');
  };

  const submitAnswer = async () => {
    if (!currentChallenge || !userAnswer) return;
    
    try {
      let response;
      
      if (gameMode === 'guess-prompt') {
        response = await fetch(`${API_BASE_URL}/api/evaluate/guess-prompt`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            challengeId: currentChallenge.id,
            selectedAnswer: userAnswer,
            gameMode,
            level
          })
        });
      } else if (gameMode === 'craft-prompt') {
        response = await fetch(`${API_BASE_URL}/api/evaluate/craft-prompt`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            challengeId: currentChallenge.id,
            userPrompt: userAnswer,
            gameMode,
            level
          })
        });
      }
      
      const result = await response.json();
      
      if (result.correct) {
        setScore(score + result.score);
        setFeedback(`${result.feedback} +${result.score} points!`);
      } else {
        setFeedback(result.feedback + (result.suggestions ? ` ${result.suggestions}` : ''));
      }
      
      // Update leaderboard
      await updateLeaderboard(result.score);
      
    } catch (error) {
      console.error('Failed to evaluate answer:', error);
      // Fallback evaluation
      let isCorrect = false;
      
      if (gameMode === 'guess-prompt') {
        isCorrect = userAnswer === currentChallenge.correctPrompt;
      } else if (gameMode === 'craft-prompt') {
        isCorrect = userAnswer.toLowerCase().includes('recipe');
      }

      if (isCorrect) {
        setScore(score + 100);
        setFeedback('Correct! +100 points');
      } else {
        setFeedback('Not quite right. Try again!');
      }
    }
  };
  
  const updateLeaderboard = async (earnedScore) => {
    try {
      await fetch(`${API_BASE_URL}/api/leaderboard`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerName: 'Player', // In a real app, this would be the logged-in user
          score: earnedScore,
          gameMode,
          level
        })
      });
    } catch (error) {
      console.error('Failed to update leaderboard:', error);
    }
  };
  
  const loadLeaderboard = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/leaderboard`);
      const data = await response.json();
      setLeaderboard(data);
    } catch (error) {
      console.error('Failed to load leaderboard:', error);
    }
  };
  
  // Load leaderboard on component mount
  useEffect(() => {
    loadLeaderboard();
  }, []);

  const MenuScreen = () => (
    <div className="menu-screen">
      <h1>🎯 PromptCraft Game</h1>
      <p className="subtitle">Master the art of prompt engineering!</p>
      
      <div className="level-selector">
        <h3>Choose Your Level:</h3>
        <div className="level-buttons">
          {levels.map(lvl => (
            <button 
              key={lvl}
              className={`level-btn ${level === lvl ? 'active' : ''}`}
              onClick={() => setLevel(lvl)}
            >
              {lvl.charAt(0).toUpperCase() + lvl.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="game-modes">
        <h3>Select Game Mode:</h3>
        {Object.entries(gameModes).map(([key, mode]) => (
          <div key={key} className="game-mode-card">
            <h4>{mode.title}</h4>
            <p>{mode.description}</p>
            <button 
              className="start-btn"
              onClick={() => startGame(key)}
            >
              Start Game
            </button>
          </div>
        ))}
      </div>

      <div className="menu-footer">
        <button 
          className="secondary-btn"
          onClick={() => setCurrentScreen('leaderboard')}
        >
          🏆 Leaderboard
        </button>
        <div className="score-display">Current Score: {score}</div>
      </div>
    </div>
  );

  const GameScreen = () => {
    if (!currentChallenge) return <div>Loading challenge...</div>;

    return (
      <div className="game-screen">
        <div className="game-header">
          <button 
            className="back-btn"
            onClick={() => setCurrentScreen('menu')}
          >
            ← Back to Menu
          </button>
          <h2>{gameModes[gameMode].title}</h2>
          <div className="score-display">Score: {score}</div>
        </div>

        <div className="challenge-content">
          {gameMode === 'guess-prompt' && (
            <div className="guess-prompt-challenge">
              <h3>AI Output:</h3>
              <div className="output-box">
                {currentChallenge.output}
              </div>
              <h3>Which prompt created this output?</h3>
              <div className="options">
                {currentChallenge.options.map((option, index) => (
                  <button
                    key={index}
                    className={`option-btn ${userAnswer === option ? 'selected' : ''}`}
                    onClick={() => setUserAnswer(option)}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          )}

          {gameMode === 'craft-prompt' && (
            <div className="craft-prompt-challenge">
              <h3>Target Output:</h3>
              <div className="output-box">
                {currentChallenge.targetOutput}
              </div>
              <h3>Write a prompt to achieve this output:</h3>
              <textarea
                className="prompt-input"
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                placeholder="Enter your prompt here..."
                rows={4}
              />
              {currentChallenge.hint && (
                <div className="hint">💡 Hint: {currentChallenge.hint}</div>
              )}
            </div>
          )}
        </div>

        <div className="game-actions">
          <button 
            className="submit-btn"
            onClick={submitAnswer}
            disabled={!userAnswer}
          >
            Submit Answer
          </button>
          {feedback && (
            <div className={`feedback ${feedback.includes('Correct') || feedback.includes('Good job') ? 'success' : 'error'}`}>
              {feedback}
              {(feedback.includes('Correct') || feedback.includes('Good job')) && (
                <button 
                  className="next-challenge-btn"
                  onClick={() => loadChallenge(gameMode, level)}
                  style={{ marginTop: '10px', marginLeft: '10px' }}
                >
                  Next Challenge →
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  const LeaderboardScreen = () => (
    <div className="leaderboard-screen">
      <div className="screen-header">
        <button 
          className="back-btn"
          onClick={() => setCurrentScreen('menu')}
        >
          ← Back to Menu
        </button>
        <h2>🏆 Leaderboard</h2>
      </div>
      
      <div className="leaderboard-content">
        <div className="leaderboard-item current-user">
          <span className="rank">#You</span>
          <span className="name">Current Session</span>
          <span className="score">{score} pts</span>
        </div>
        
        {leaderboard.length > 0 ? (
          <div className="global-leaderboard">
            <h3>Global Rankings</h3>
            {leaderboard.map((player, index) => (
              <div key={player.name} className="leaderboard-item">
                <span className="rank">#{index + 1}</span>
                <span className="name">{player.name}</span>
                <span className="score">{player.totalScore} pts</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="coming-soon">
            No players yet - be the first to set a high score!
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="app">
      {currentScreen === 'menu' && <MenuScreen />}
      {currentScreen === 'game' && <GameScreen />}
      {currentScreen === 'leaderboard' && <LeaderboardScreen />}
    </div>
  );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
