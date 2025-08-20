# 🤖 Agentic RAG Chatbot - Complete Project Documentation

## 📋 Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture](#architecture)
3. [Features](#features)
4. [Technology Stack](#technology-stack)
5. [Project Structure](#project-structure)
6. [Installation & Setup](#installation--setup)
7. [Configuration](#configuration)
8. [API Documentation](#api-documentation)
9. [Database Schema](#database-schema)
10. [Development Guide](#development-guide)
11. [Deployment](#deployment)
12. [Troubleshooting](#troubleshooting)
13. [Contributing](#contributing)

---

## 📖 Project Overview

The **Agentic RAG Chatbot** is a modern, full-stack AI-powered conversational application that combines Retrieval-Augmented Generation (RAG) with intelligent agent capabilities. The system provides users with a sophisticated chat interface that can process documents, search the web, and maintain contextual conversations.

### Key Capabilities

- **🧠 Intelligent Conversation**: Multi-turn conversations with context awareness
- **📄 Document Processing**: Upload and query PDF, TXT, and MD files
- **🌐 Web Search Integration**: Real-time web search capabilities via Tavily
- **👤 User Authentication**: Secure user management with Supabase
- **💾 Persistent Chat History**: Session management with message persistence
- **📱 Responsive Design**: Mobile-first UI with adaptive sidebar
- **🔄 Real-time Updates**: Live message streaming and status updates

---

## 🏗️ Architecture

### System Architecture Overview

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

### Component Architecture

#### Frontend (React Application)
- **Authentication Layer**: Supabase Auth integration
- **Chat Interface**: Real-time messaging with markdown support
- **Session Management**: Persistent chat history
- **File Upload**: Document processing interface
- **Responsive UI**: Mobile-optimized design

#### Backend (FastAPI + LangGraph)
- **Enhanced Agentic RAG System**: Intelligent routing and processing
- **LangGraph Workflow**: State-based conversation orchestration
- **Vector Store**: FAISS-powered document retrieval
- **Tool Integration**: Web search and document processing
- **API Layer**: RESTful endpoints with automatic documentation

#### Database (Supabase)
- **User Management**: Authentication and profiles
- **Chat Sessions**: Conversation persistence
- **Message History**: Full message storage
- **File Metadata**: Upload tracking and management

---

## ✨ Features

### 🔐 Authentication & User Management
- **Email/Password Authentication**: Secure user registration and login
- **Session Persistence**: Automatic session restoration
- **User Profiles**: Customizable user information
- **Password Reset**: Email-based password recovery

### 💬 Chat Interface
- **Real-time Messaging**: Instant message delivery
- **Markdown Rendering**: Rich text formatting with code highlighting
- **Message History**: Persistent conversation storage
- **Session Management**: Multiple chat sessions per user
- **Mobile Responsive**: Adaptive sidebar and touch-friendly interface

### 🧠 AI Capabilities
- **Multi-LLM Support**: Groq and Google Gemini integration
- **Intelligent Routing**: Automatic decision between RAG, web search, or direct response
- **Context Awareness**: Maintains conversation context across messages
- **Tool Integration**: Seamless web search and document processing

### 📄 Document Processing
- **Multi-format Support**: PDF, TXT, MD file processing
- **Batch Upload**: Multiple file processing
- **Vector Embeddings**: FastEmbed with OpenAI fallback
- **Smart Chunking**: Optimized text splitting for retrieval
- **Re-ranking**: FlashRank for improved relevance

### 🌐 Web Search
- **Tavily Integration**: Real-time web search capabilities
- **Contextual Search**: Query-aware search result filtering
- **Source Attribution**: Proper citation of web sources

---

## 🛠️ Technology Stack

### Frontend Technologies

| Technology | Version | Purpose |
|------------|---------|----------|
| **React** | 19.1.1 | UI Framework |
| **React Router** | 7.8.0 | Client-side routing |
| **Axios** | 1.11.0 | HTTP client |
| **React Markdown** | 10.1.0 | Markdown rendering |
| **React Icons** | 5.5.0 | Icon library |
| **Supabase JS** | 2.55.0 | Database & Auth client |
| **Tailwind CSS** | 4.1.11 | Utility-first CSS |

### Backend Technologies

| Technology | Version | Purpose |
|------------|---------|----------|
| **FastAPI** | Latest | Web framework |
| **LangChain** | Latest | LLM orchestration |
| **LangGraph** | Latest | Workflow management |
| **FAISS** | Latest | Vector similarity search |
| **FastEmbed** | Latest | Embedding generation |
| **FlashRank** | Latest | Result re-ranking |
| **Uvicorn** | Latest | ASGI server |

### External Services

| Service | Purpose |
|---------|----------|
| **Supabase** | Database, Authentication, Storage |
| **Groq** | Primary LLM provider |
| **Google Gemini** | Fallback LLM provider |
| **Tavily** | Web search API |
| **OpenAI** | Fallback embeddings |

---

## 📁 Project Structure

```
Agentic Conv/
├── 📁 frontend/agenticrag/          # React Frontend Application
│   ├── 📁 public/                   # Static assets
│   ├── 📁 src/
│   │   ├── 📁 components/           # React components
│   │   │   ├── 📁 Auth/             # Authentication components
│   │   │   ├── 📁 Debug/            # Debug utilities
│   │   │   ├── ChatInterface.jsx    # Main chat component
│   │   │   └── ProtectedRoute.jsx   # Route protection
│   │   ├── 📁 contexts/             # React contexts
│   │   │   └── AuthContext.jsx      # Authentication context
│   │   ├── 📁 lib/                  # Utility libraries
│   │   │   └── supabase.js          # Supabase configuration
│   │   ├── 📁 services/             # API services
│   │   │   └── database.js          # Database operations
│   │   ├── App.js                   # Main App component
│   │   └── index.js                 # Application entry point
│   ├── package.json                 # Frontend dependencies
│   ├── .env                         # Environment variables
│   └── supabase-schema.sql          # Database schema
│
├── 📁 backend/                      # FastAPI Backend
│   ├── 📁 app/
│   │   ├── 📁 models/               # Pydantic models
│   │   │   └── schemas.py           # API schemas
│   │   ├── 📁 services/             # Business logic
│   │   │   ├── agentic_rag.py       # Enhanced RAG system
│   │   │   └── chatbot.py           # Basic chatbot
│   │   └── main.py                  # FastAPI application
│   ├── Pipfile                      # Python dependencies
│   ├── .env                         # Environment variables
│   └── start_server.py              # Server startup script
│
├── 📁 chatbot_django_langgraph/     # Django Implementation (Legacy)
│   ├── 📁 djangoapp/               # Django application
│   ├── 📁 djangoproj/              # Django project
│   ├── 📁 templates/               # HTML templates
│   ├── agentic_rag_enhanced.py     # Core RAG implementation
│   ├── manage.py                   # Django management
│   └── Pipfile                     # Dependencies
│
├── 📄 SUPABASE_SETUP.md            # Supabase configuration guide
├── 📄 SUPABASE_DATABASE_SETUP.md   # Database setup guide
└── 📄 PROJECT_DOCUMENTATION.md     # This documentation
```

---

## 🚀 Installation & Setup

### Prerequisites

- **Node.js** 18+ and npm
- **Python** 3.8+ with pipenv
- **Supabase Account** (free tier available)
- **API Keys** for:
  - Groq API
  - Tavily Search API
  - Google Gemini API (optional)
  - OpenAI API (optional, for embeddings fallback)

### 1. Clone the Repository

```bash
git clone <repository-url>
cd "Agentic Conv"
```

### 2. Frontend Setup

```bash
cd frontend/agenticrag

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env with your Supabase credentials
# REACT_APP_SUPABASE_URL=your_supabase_url
# REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Backend Setup

```bash
cd ../../backend

# Install Python dependencies
pipenv install

# Create environment file
cp .env.example .env

# Edit .env with your API keys
# GROQ_API_KEY=your_groq_api_key
# TAVILY_API_KEY=your_tavily_api_key
# GOOGLE_API_KEY=your_google_api_key (optional)
# OPENAI_API_KEY=your_openai_api_key (optional)
```

### 4. Database Setup

1. **Create Supabase Project**:
   - Go to [supabase.com](https://supabase.com)
   - Create a new project
   - Note your project URL and anon key

2. **Run Database Schema**:
   - Open Supabase SQL Editor
   - Copy contents of `frontend/agenticrag/supabase-schema.sql`
   - Execute the SQL to create tables and policies

3. **Configure Authentication**:
   - Go to Authentication > Settings
   - Set Site URL to `http://localhost:3000`
   - Configure email templates (optional)

### 5. Start the Applications

**Terminal 1 - Backend**:
```bash
cd backend
pipenv shell
python start_server.py
# Backend runs on http://localhost:8000
```

**Terminal 2 - Frontend**:
```bash
cd frontend/agenticrag
npm start
# Frontend runs on http://localhost:3000
```

---

## ⚙️ Configuration

### Environment Variables

#### Frontend (.env)
```env
REACT_APP_SUPABASE_URL=your_supabase_project_url
REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key
REACT_APP_BACKEND_URL=http://localhost:8000
```

#### Backend (.env)
```env
# LLM API Keys
GROQ_API_KEY=your_groq_api_key
TAVILY_API_KEY=your_tavily_search_api_key
GOOGLE_API_KEY=your_google_gemini_key
OPENAI_API_KEY=your_openai_key

# Server Configuration
PORT=8000
HOST=0.0.0.0
DEBUG=true

# CORS Settings
ALLOWED_ORIGINS=http://localhost:3000
```

### API Key Setup

1. **Groq API** (Primary LLM):
   - Visit [console.groq.com](https://console.groq.com)
   - Create account and generate API key
   - Free tier available with rate limits

2. **Tavily Search** (Web Search):
   - Visit [tavily.com](https://tavily.com)
   - Sign up for API access
   - Free tier includes 1000 searches/month

3. **Google Gemini** (Optional LLM):
   - Visit [ai.google.dev](https://ai.google.dev)
   - Generate API key
   - Free tier available

4. **OpenAI** (Optional Embeddings):
   - Visit [platform.openai.com](https://platform.openai.com)
   - Generate API key
   - Pay-per-use pricing

---

## 📚 API Documentation

### FastAPI Endpoints

Once the backend is running, visit `http://localhost:8000/docs` for interactive API documentation.

#### Core Endpoints

**POST /chat**
- **Purpose**: Process chat messages through the RAG system
- **Request Body**:
  ```json
  {
    "messages": [
      {"role": "user", "content": "Your question here"}
    ],
    "uploaded_files": [] // Optional file data
  }
  ```
- **Response**:
  ```json
  {
    "messages": [
      {"role": "assistant", "content": "AI response"}
    ]
  }
  ```

**POST /upload**
- **Purpose**: Upload and process documents
- **Request**: Multipart form data with files
- **Response**: File processing status and metadata

**GET /health**
- **Purpose**: Health check endpoint
- **Response**: Service status information

### Frontend API Services

#### Database Services (`services/database.js`)

**Chat Sessions**:
```javascript
// Create new chat session
chatSessionsService.create(userId, title)

// Get user's chat sessions
chatSessionsService.getByUserId(userId)

// Update session
chatSessionsService.update(sessionId, updates)

// Delete session
chatSessionsService.delete(sessionId)
```

**Messages**:
```javascript
// Add message to session
messagesService.create(sessionId, role, content)

// Get session messages
messagesService.getBySessionId(sessionId)

// Update message
messagesService.update(messageId, updates)
```

---

## 🗄️ Database Schema

### Tables Overview

#### `user_profiles`
```sql
CREATE TABLE user_profiles (
  id UUID REFERENCES auth.users PRIMARY KEY,
  email TEXT NOT NULL,
  name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### `chat_sessions`
```sql
CREATE TABLE chat_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users NOT NULL,
  title TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### `messages`
```sql
CREATE TABLE messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID REFERENCES chat_sessions(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content TEXT NOT NULL,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### `file_uploads`
```sql
CREATE TABLE file_uploads (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users NOT NULL,
  session_id UUID REFERENCES chat_sessions(id),
  filename TEXT NOT NULL,
  file_size INTEGER,
  file_type TEXT,
  storage_path TEXT,
  processed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Row Level Security (RLS)

All tables implement RLS policies to ensure users can only access their own data:

- **user_profiles**: Users can read/update their own profile
- **chat_sessions**: Users can CRUD their own sessions
- **messages**: Users can CRUD messages in their sessions
- **file_uploads**: Users can CRUD their own uploads

---

## 👨‍💻 Development Guide

### Code Structure Guidelines

#### Frontend Components

**Component Organization**:
```
src/components/
├── Auth/              # Authentication components
├── Debug/             # Development utilities
├── ChatInterface.jsx  # Main chat component
└── ProtectedRoute.jsx # Route protection
```

**State Management**:
- **AuthContext**: Global authentication state
- **Local State**: Component-specific state with useState
- **Session Storage**: Chat session persistence

**Styling Approach**:
- **Tailwind CSS**: Utility-first styling
- **CSS Modules**: Component-specific styles
- **Responsive Design**: Mobile-first approach

#### Backend Architecture

**Service Layer Pattern**:
```python
# services/agentic_rag.py
class EnhancedAgenticRAGSystem:
    def __init__(self):
        self.llm = init_chat_model(...)
        self.graph = self._build_graph()
    
    def process_query(self, messages, files=None):
        # Main processing logic
        pass
```

**LangGraph Workflow**:
```python
def _build_graph(self):
    workflow = StateGraph(AgenticRAGState)
    
    # Add processing nodes
    workflow.add_node("process_files", self._process_files_node)
    workflow.add_node("route_query", self._route_query_node)
    workflow.add_node("rag_retrieval", self._rag_retrieval_node)
    
    # Define workflow edges
    workflow.set_entry_point("process_files")
    workflow.add_edge("process_files", "route_query")
    
    return workflow.compile()
```

### Development Workflow

1. **Feature Development**:
   - Create feature branch from main
   - Implement frontend and backend changes
   - Test locally with both servers running
   - Submit pull request

2. **Testing Strategy**:
   - **Frontend**: React Testing Library
   - **Backend**: FastAPI test client
   - **Integration**: End-to-end testing
   - **Manual**: Cross-browser testing

3. **Code Quality**:
   - **Linting**: ESLint for frontend, Black for backend
   - **Type Checking**: TypeScript (optional), Python type hints
   - **Documentation**: JSDoc comments, Python docstrings

### Debugging Tools

#### Frontend Debugging
- **React DevTools**: Component inspection
- **Supabase Debug Panel**: Database connection testing
- **Browser Console**: Network and error monitoring

#### Backend Debugging
- **FastAPI Docs**: Interactive API testing at `/docs`
- **Uvicorn Logs**: Server request/response logging
- **Python Debugger**: pdb for step-through debugging

---

## 🚀 Deployment

### Production Deployment Options

#### Frontend Deployment (Vercel/Netlify)

**Vercel Deployment**:
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy from frontend directory
cd frontend/agenticrag
vercel --prod
```

**Environment Variables**:
- `REACT_APP_SUPABASE_URL`
- `REACT_APP_SUPABASE_ANON_KEY`
- `REACT_APP_BACKEND_URL`

#### Backend Deployment (Railway/Heroku)

**Railway Deployment**:
```bash
# Install Railway CLI
npm install -g @railway/cli

# Deploy from backend directory
cd backend
railway login
railway init
railway up
```

**Docker Deployment**:
```dockerfile
# Dockerfile for backend
FROM python:3.12-slim

WORKDIR /app
COPY Pipfile Pipfile.lock ./
RUN pip install pipenv && pipenv install --system --deploy

COPY . .
EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

#### Database (Supabase)

**Production Configuration**:
1. **Upgrade Plan**: Consider paid plan for production
2. **Custom Domain**: Configure custom domain
3. **Backup Strategy**: Enable automatic backups
4. **Monitoring**: Set up alerts and monitoring

### Environment Configuration

**Production Environment Variables**:
```env
# Frontend
REACT_APP_SUPABASE_URL=https://your-project.supabase.co
REACT_APP_SUPABASE_ANON_KEY=your_production_anon_key
REACT_APP_BACKEND_URL=https://your-backend-domain.com

# Backend
GROQ_API_KEY=your_production_groq_key
TAVILY_API_KEY=your_production_tavily_key
ALLOWED_ORIGINS=https://your-frontend-domain.com
DEBUG=false
```

### Performance Optimization

#### Frontend Optimizations
- **Code Splitting**: Lazy load components
- **Bundle Analysis**: Use webpack-bundle-analyzer
- **Image Optimization**: Compress and optimize images
- **Caching**: Implement service worker caching

#### Backend Optimizations
- **Connection Pooling**: Database connection optimization
- **Caching**: Redis for response caching
- **Rate Limiting**: API rate limiting implementation
- **Monitoring**: Application performance monitoring

---

## 🔧 Troubleshooting

### Common Issues

#### Frontend Issues

**Authentication Problems**:
```
Error: "No API key found"
Solution: Check REACT_APP_SUPABASE_* environment variables
```

**Build Failures**:
```
Error: Module not found
Solution: Clear node_modules and reinstall dependencies
```

**CORS Errors**:
```
Error: CORS policy blocked
Solution: Verify backend ALLOWED_ORIGINS configuration
```

#### Backend Issues

**API Key Errors**:
```
Error: "Invalid API key"
Solution: Verify all API keys in .env file
```

**Import Errors**:
```
Error: ModuleNotFoundError
Solution: Ensure pipenv environment is activated
```

**Database Connection**:
```
Error: "Connection refused"
Solution: Check Supabase project status and credentials
```

#### Database Issues

**Table Not Found**:
```
Error: "relation does not exist"
Solution: Run supabase-schema.sql in SQL Editor
```

**Permission Denied**:
```
Error: "Row Level Security"
Solution: Ensure user is authenticated and policies are correct
```

### Debug Tools

#### Frontend Debug Panel
Access the debug panel by adding `?debug=true` to the URL:
- Tests Supabase connection
- Verifies table access
- Shows authentication status
- Displays API connectivity

#### Backend Health Check
Visit `http://localhost:8000/health` to verify:
- Server status
- API key validation
- Service connectivity
- System resources

### Performance Issues

**Slow Response Times**:
1. Check API rate limits
2. Verify network connectivity
3. Monitor server resources
4. Optimize database queries

**Memory Issues**:
1. Monitor application memory usage
2. Implement proper cleanup
3. Optimize vector store size
4. Use pagination for large datasets

---

## 🤝 Contributing

### Development Setup

1. **Fork the Repository**
2. **Clone Your Fork**:
   ```bash
   git clone https://github.com/your-username/agentic-rag-chatbot.git
   ```
3. **Create Feature Branch**:
   ```bash
   git checkout -b feature/your-feature-name
   ```
4. **Make Changes and Test**
5. **Submit Pull Request**

### Code Standards

#### Frontend Standards
- **ESLint**: Follow React best practices
- **Prettier**: Consistent code formatting
- **Component Structure**: Functional components with hooks
- **Naming**: PascalCase for components, camelCase for functions

#### Backend Standards
- **Black**: Python code formatting
- **Type Hints**: Use Python type annotations
- **Docstrings**: Document all functions and classes
- **Error Handling**: Comprehensive exception handling

### Testing Requirements

#### Frontend Testing
```bash
# Run tests
npm test

# Test coverage
npm run test:coverage
```

#### Backend Testing
```bash
# Run tests
pipenv run pytest

# Test with coverage
pipenv run pytest --cov=app
```

### Documentation Updates

When contributing:
1. Update relevant documentation
2. Add JSDoc/docstring comments
3. Update API documentation
4. Include usage examples

---

## 📞 Support & Resources

### Documentation Links
- **React**: [reactjs.org](https://reactjs.org)
- **FastAPI**: [fastapi.tiangolo.com](https://fastapi.tiangolo.com)
- **LangChain**: [langchain.com](https://langchain.com)
- **Supabase**: [supabase.com/docs](https://supabase.com/docs)

### Community Support
- **GitHub Issues**: Report bugs and feature requests
- **Discussions**: Community Q&A and discussions
- **Discord**: Real-time community support

### Professional Support
For enterprise support and custom development:
- Technical consulting available
- Custom feature development
- Deployment and scaling assistance
- Training and workshops

---

## 📄 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **LangChain Team**: For the excellent LLM framework
- **Supabase Team**: For the powerful backend-as-a-service platform
- **FastAPI Team**: For the modern Python web framework
- **React Team**: For the robust frontend framework
- **Open Source Community**: For the countless libraries and tools

---

*Last Updated: January 2025*
*Version: 1.0.0*