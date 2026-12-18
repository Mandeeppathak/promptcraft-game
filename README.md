# 🎯 PromptCraft Game

A gamified approach to mastering **Prompt Engineering** through interactive challenges and AI-powered evaluation.

![PromptCraft Game](https://img.shields.io/badge/Status-Complete-brightgreen)
![React](https://img.shields.io/badge/React-18.2.0-blue)
![Node.js](https://img.shields.io/badge/Node.js-Express-green)
![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4-orange)

## 🎮 Game Modes

### 🎯 Guess the Prompt
- See AI-generated output
- Choose the correct prompt from multiple options
- Test your understanding of prompt-response relationships

### ✍️ Craft the Prompt
- Given a target output, write the perfect prompt
- **GPT-4 powered evaluation** of your prompt quality
- Get intelligent feedback and suggestions

### 🏆 Compare Prompts
- Analyze different prompting approaches
- Learn what makes prompts effective

## 🚀 Features

- **Progressive Difficulty**: Beginner → Intermediate → Expert levels
- **Real-time Scoring**: Points system with instant feedback
- **Global Leaderboard**: Compete with other players
- **AI-Powered Evaluation**: GPT-4 judges prompt quality
- **Dynamic Challenges**: Unlimited content generation
- **Modern UI**: Beautiful, responsive design
- **Professional Architecture**: Full-stack React + Node.js

## 🛠️ Tech Stack

### Frontend
- **React 18** - Modern UI framework
- **CSS3** - Custom styling with animations
- **Fetch API** - Backend communication

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **OpenAI GPT-4** - AI evaluation engine
- **CORS** - Cross-origin resource sharing

## 📦 Installation

### Prerequisites
- Node.js 16+ 
- npm or yarn
- OpenAI API key

### 1. Clone Repository
```bash
git clone https://github.com/Mandeeppathak/promptcraft-game.git
cd promptcraft-game
```

### 2. Install Dependencies

**Backend:**
```bash
cd backend
npm install
```

**Frontend:**
```bash
cd frontend
npm install
```

### 3. Environment Setup
```bash
cd backend
cp .env.example .env
```

Edit `.env` and add your OpenAI API key:
```env
OPENAI_API_KEY=your-openai-api-key-here
PORT=5000
```

### 4. Run the Application

For a backend host other than `http://localhost:5000`, set the frontend API
base URL before starting React:

```bash
cd frontend
cp .env.example .env
# Edit REACT_APP_API_URL if needed
```

**Start Backend (Terminal 1):**
```bash
cd backend
npm start
```

**Start Frontend (Terminal 2):**
```bash
cd frontend
npm start
```

**Access the game:** http://localhost:3000

## 🎯 How to Play

1. **Choose Your Level**: Select Beginner, Intermediate, or Expert
2. **Pick a Game Mode**: Try different challenge types
3. **Play & Learn**: Answer challenges and get instant feedback
4. **Earn Points**: Build your score and climb the leaderboard
5. **Master Prompting**: Improve your prompt engineering skills!

## 🏗️ Project Structure

```
promptcraft-game/
├── frontend/                 # React frontend
│   ├── src/
│   │   ├── index.js         # Main game component
│   │   └── index.css        # Styling
│   └── package.json
├── backend/                  # Node.js backend
│   ├── index.js             # Express server & API
│   ├── .env.example         # Environment template
│   └── package.json
├── data/                     # Game data (if any)
├── README.md
└── .gitignore
```

## 🔧 API Endpoints

### Challenges
- `GET /api/challenge/:gameMode/:level` - Get random challenge
- `POST /api/evaluate/guess-prompt` - Evaluate guess-prompt answers
- `POST /api/evaluate/craft-prompt` - GPT-4 evaluation of crafted prompts
- `POST /api/generate-challenge` - Generate new challenges

### Leaderboard
- `GET /api/leaderboard` - Get top players
- `POST /api/leaderboard` - Update player score

### System
- `GET /api/health` - Health check
- `GET /` - API status

## 🎨 Game Screenshots

*Add screenshots of your game interface here*

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 Future Enhancements

- [ ] User authentication system
- [ ] Supabase/Firebase integration
- [ ] Custom challenge creation
- [ ] Multiplayer competitions
- [ ] Advanced analytics
- [ ] Mobile app version

## 🔐 Security Notes

- Never commit your `.env` file
- Keep your OpenAI API key secure
- Use environment variables for all sensitive data

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- OpenAI for GPT-4 API
- React team for the amazing framework
- The prompt engineering community

## 📞 Support

If you encounter any issues or have questions:
- Open an issue on GitHub
- Check the troubleshooting section below

## 🔧 Troubleshooting

### Common Issues

**Backend won't start:**
- Check if you have Node.js installed
- Verify your `.env` file has the correct API key
- Make sure port 5000 is available

**Frontend can't connect to backend:**
- Ensure backend is running on port 5000
- Check for CORS issues
- Verify API endpoints are accessible

**GPT-4 evaluation not working:**
- Confirm your OpenAI API key is valid
- Check your OpenAI account has credits
- Verify internet connection

---

**Made with ❤️ for the prompt engineering community**