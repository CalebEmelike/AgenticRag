# 🤖 Agentic RAG Chatbot

> A modern, full-stack AI-powered conversational application with Retrieval-Augmented Generation (RAG) and intelligent agent capabilities.

[![React](https://img.shields.io/badge/React-19.1.1-blue.svg)](https://reactjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Latest-green.svg)](https://fastapi.tiangolo.com/)
[![LangChain](https://img.shields.io/badge/LangChain-Latest-orange.svg)](https://langchain.com/)
[![Supabase](https://img.shields.io/badge/Supabase-2.55.0-purple.svg)](https://supabase.com/)

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Python 3.8+ with pipenv
- Supabase account (free)
- API keys: Groq, Tavily Search

### 1. Clone & Setup
```bash
git clone <repository-url>
cd "Agentic Conv"
```

### 2. Frontend Setup
```bash
cd frontend/agenticrag
npm install
cp .env.example .env
# Edit .env with your Supabase credentials
npm start  # Runs on http://localhost:3000
```

### 3. Backend Setup
```bash
cd ../../backend
pipenv install
cp .env.example .env
# Edit .env with your API keys
pipenv shell
python start_server.py  # Runs on http://localhost:8000
```

### 4. Database Setup
1. Create a [Supabase project](https://supabase.com)
2. Run the SQL schema from `frontend/agenticrag/supabase-schema.sql`
3. Configure authentication settings

## ✨ Features

🧠 **Intelligent Conversations** - Multi-turn chat with context awareness  
📄 **Document Processing** - Upload and query PDF, TXT, MD files  
🌐 **Web Search** - Real-time search integration via Tavily  
👤 **User Authentication** - Secure login with Supabase  
💾 **Chat History** - Persistent conversation storage  
📱 **Responsive Design** - Mobile-optimized interface  
🔄 **Real-time Updates** - Live message streaming  

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │    Backend      │    │   External      │
│   (React)       │◄──►│   (FastAPI)     │◄──►│   Services      │
│                 │    │                 │    │                 │
│ • Chat UI       │    │ • RAG System    │    │ • Groq LLM      │
│ • Auth          │    │ • File Proc.    │    │ • Tavily Search │
│ • Session Mgmt  │    │ • Vector Store  │    │ • Supabase DB   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🛠️ Technology Stack

### Frontend
- **React 19** - Modern UI framework
- **React Router** - Client-side routing
- **Tailwind CSS** - Utility-first styling
- **React Markdown** - Rich text rendering
- **Supabase JS** - Database & auth client

### Backend
- **FastAPI** - High-performance Python web framework
- **LangChain** - LLM orchestration framework
- **LangGraph** - Workflow state management
- **FAISS** - Vector similarity search
- **FastEmbed** - Efficient embeddings

### Database & Services
- **Supabase** - PostgreSQL database with auth
- **Groq** - Primary LLM provider
- **Tavily** - Web search API
- **Google Gemini** - Fallback LLM

## 📁 Project Structure

```
Agentic Conv/
├── 📁 frontend/agenticrag/     # React application
│   ├── 📁 src/components/      # UI components
│   ├── 📁 src/contexts/        # React contexts
│   ├── 📁 src/services/        # API services
│   └── package.json            # Dependencies
│
├── 📁 backend/                 # FastAPI application
│   ├── 📁 app/services/        # Business logic
│   ├── 📁 app/models/          # Data models
│   ├── main.py                 # API endpoints
│   └── Pipfile                 # Dependencies
│
├── 📁 chatbot_django_langgraph/ # Django implementation
│   ├── agentic_rag_enhanced.py # Core RAG system
│   └── templates/              # HTML templates
│
├── 📄 PROJECT_DOCUMENTATION.md # Complete documentation
├── 📄 SUPABASE_SETUP.md       # Database setup guide
└── 📄 README.md               # This file
```

## 🔧 Configuration

### Required API Keys

1. **Groq API** (Primary LLM)
   - Get key: [console.groq.com](https://console.groq.com)
   - Free tier available

2. **Tavily Search** (Web Search)
   - Get key: [tavily.com](https://tavily.com)
   - 1000 free searches/month

3. **Supabase** (Database)
   - Create project: [supabase.com](https://supabase.com)
   - Free tier includes auth + database

### Environment Variables

**Frontend (.env)**:
```env
REACT_APP_SUPABASE_URL=your_supabase_url
REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key
```

**Backend (.env)**:
```env
GROQ_API_KEY=your_groq_api_key
TAVILY_API_KEY=your_tavily_api_key
GOOGLE_API_KEY=your_google_api_key  # Optional
OPENAI_API_KEY=your_openai_api_key  # Optional
```

## 📚 Documentation

- **📖 [Complete Documentation](PROJECT_DOCUMENTATION.md)** - Comprehensive guide
- **🗄️ [Database Setup](SUPABASE_DATABASE_SETUP.md)** - Database configuration
- **⚙️ [Supabase Setup](SUPABASE_SETUP.md)** - Authentication setup
- **🔗 [API Docs](http://localhost:8000/docs)** - Interactive API documentation

## 🚀 Deployment

### Frontend (Vercel/Netlify)
```bash
cd frontend/agenticrag
npm run build
# Deploy build folder to your hosting platform
```

### Backend (Railway/Heroku)
```bash
cd backend
# Configure environment variables on your platform
# Deploy using platform-specific commands
```

### Database (Supabase)
- Production-ready out of the box
- Configure custom domain and SSL
- Enable backups and monitoring

## 🔍 Key Features Deep Dive

### 🧠 Enhanced RAG System
- **Intelligent Routing**: Automatically chooses between RAG, web search, or direct response
- **Multi-format Support**: Processes PDF, TXT, and Markdown files
- **Advanced Embeddings**: FastEmbed with OpenAI fallback
- **Smart Re-ranking**: FlashRank for improved relevance

### 💬 Chat Interface
- **Real-time Messaging**: Instant message delivery with loading states
- **Markdown Support**: Rich text rendering with syntax highlighting
- **Session Management**: Multiple persistent chat sessions
- **Mobile Responsive**: Touch-friendly interface with adaptive sidebar

### 🔐 Authentication & Security
- **Supabase Auth**: Email/password with optional social login
- **Row Level Security**: Database-level access control
- **Session Persistence**: Automatic login state restoration
- **Secure API**: CORS protection and rate limiting

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes and test thoroughly
4. Commit your changes: `git commit -m 'Add amazing feature'`
5. Push to the branch: `git push origin feature/amazing-feature`
6. Open a Pull Request

### Development Guidelines
- Follow existing code style and conventions
- Add tests for new features
- Update documentation as needed
- Ensure all tests pass before submitting

## 🐛 Troubleshooting

### Common Issues

**"No API key found"**
- Check environment variables are set correctly
- Restart development servers after changing .env files

**"Table not found"**
- Run the database schema in Supabase SQL Editor
- Verify you're connected to the correct project

**CORS errors**
- Check ALLOWED_ORIGINS in backend configuration
- Ensure frontend URL matches backend settings

**Build failures**
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Check Node.js version compatibility

### Debug Tools
- **Frontend**: Add `?debug=true` to URL for debug panel
- **Backend**: Visit `/docs` for interactive API testing
- **Database**: Use Supabase dashboard for data inspection

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [LangChain](https://langchain.com/) - LLM framework
- [Supabase](https://supabase.com/) - Backend-as-a-Service
- [FastAPI](https://fastapi.tiangolo.com/) - Python web framework
- [React](https://reactjs.org/) - Frontend framework
- Open source community for amazing tools and libraries

---

**🎯 Ready to build intelligent conversations?** Follow the quick start guide above and you'll have a fully functional AI chatbot running in minutes!

*For detailed documentation, troubleshooting, and advanced configuration, see [PROJECT_DOCUMENTATION.md](PROJECT_DOCUMENTATION.md)*