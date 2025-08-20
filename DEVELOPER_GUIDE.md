# 👨‍💻 Developer Guide

## Table of Contents

1. [Development Environment Setup](#development-environment-setup)
2. [Code Architecture](#code-architecture)
3. [Frontend Development](#frontend-development)
4. [Backend Development](#backend-development)
5. [Database Development](#database-development)
6. [Testing Strategy](#testing-strategy)
7. [Code Quality & Standards](#code-quality--standards)
8. [Debugging & Troubleshooting](#debugging--troubleshooting)
9. [Performance Optimization](#performance-optimization)
10. [Deployment & DevOps](#deployment--devops)
11. [Contributing Guidelines](#contributing-guidelines)

---

## 🛠️ Development Environment Setup

### Prerequisites

```bash
# Required software versions
Node.js >= 18.0.0
Python >= 3.8.0
npm >= 8.0.0
pipenv >= 2023.0.0
Git >= 2.30.0
```

### IDE Configuration

#### VS Code Extensions
```json
{
  "recommendations": [
    "ms-python.python",
    "ms-python.black-formatter",
    "bradlc.vscode-tailwindcss",
    "esbenp.prettier-vscode",
    "ms-vscode.vscode-eslint",
    "ms-python.pylint",
    "ms-vscode.vscode-json",
    "redhat.vscode-yaml"
  ]
}
```

#### VS Code Settings
```json
{
  "python.defaultInterpreterPath": "./backend/.venv/bin/python",
  "python.formatting.provider": "black",
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "tailwindCSS.includeLanguages": {
    "javascript": "javascript",
    "html": "html"
  }
}
```

### Environment Setup Script

```bash
#!/bin/bash
# setup-dev.sh

echo "🚀 Setting up Agentic RAG development environment..."

# Frontend setup
echo "📦 Installing frontend dependencies..."
cd frontend/agenticrag
npm install
cp .env.example .env
echo "✅ Frontend setup complete"

# Backend setup
echo "🐍 Installing backend dependencies..."
cd ../../backend
pipenv install --dev
cp .env.example .env
echo "✅ Backend setup complete"

# Git hooks setup
echo "🔧 Setting up git hooks..."
cp scripts/pre-commit .git/hooks/
chmod +x .git/hooks/pre-commit
echo "✅ Git hooks setup complete"

echo "🎉 Development environment ready!"
echo "📖 Next steps:"
echo "   1. Configure .env files with your API keys"
echo "   2. Set up Supabase database"
echo "   3. Run 'npm start' in frontend directory"
echo "   4. Run 'python start_server.py' in backend directory"
```

---

## 🏗️ Code Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    Agentic RAG System                      │
├─────────────────┬─────────────────┬─────────────────────────┤
│   Presentation  │    Business     │        Data             │
│     Layer       │     Logic       │       Layer             │
│                 │     Layer       │                         │
│ • React UI      │ • RAG System    │ • Supabase DB           │
│ • Components    │ • LangGraph     │ • Vector Store          │
│ • Contexts      │ • File Proc.    │ • File Storage          │
│ • Services      │ • API Layer     │ • External APIs         │
└─────────────────┴─────────────────┴─────────────────────────┘
```

### Design Patterns

#### Frontend Patterns

**1. Context Provider Pattern**
```javascript
// contexts/AuthContext.jsx
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const value = {
    user,
    login,
    logout,
    signup,
    isLoading
  };
  
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
```

**2. Custom Hooks Pattern**
```javascript
// hooks/useChat.js
export const useChat = () => {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  
  const sendMessage = useCallback(async (content) => {
    setIsLoading(true);
    try {
      const response = await chatAPI.sendMessage(content);
      setMessages(prev => [...prev, response]);
    } finally {
      setIsLoading(false);
    }
  }, []);
  
  return { messages, sendMessage, isLoading };
};
```

**3. Service Layer Pattern**
```javascript
// services/chatService.js
class ChatService {
  constructor(apiClient) {
    this.api = apiClient;
  }
  
  async sendMessage(messages, files = []) {
    return this.api.post('/chat', { messages, uploaded_files: files });
  }
  
  async uploadFiles(files) {
    const formData = new FormData();
    files.forEach(file => formData.append('files', file));
    return this.api.post('/upload', formData);
  }
}

export const chatService = new ChatService(apiClient);
```

#### Backend Patterns

**1. Dependency Injection**
```python
# services/agentic_rag.py
class EnhancedAgenticRAGSystem:
    def __init__(self, llm_provider, search_provider, embedding_provider):
        self.llm = llm_provider
        self.search = search_provider
        self.embeddings = embedding_provider
        self.graph = self._build_graph()
    
    @classmethod
    def create_default(cls):
        return cls(
            llm_provider=GroqLLM(),
            search_provider=TavilySearch(),
            embedding_provider=FastEmbed()
        )
```

**2. Strategy Pattern**
```python
# services/routing.py
class QueryRouter:
    def __init__(self):
        self.strategies = {
            'rag': RAGStrategy(),
            'web_search': WebSearchStrategy(),
            'direct': DirectLLMStrategy()
        }
    
    def route(self, query, context):
        strategy_type = self._determine_strategy(query, context)
        return self.strategies[strategy_type].execute(query, context)
```

**3. Factory Pattern**
```python
# factories/llm_factory.py
class LLMFactory:
    @staticmethod
    def create_llm(provider: str, **kwargs):
        if provider == 'groq':
            return GroqLLM(**kwargs)
        elif provider == 'openai':
            return OpenAILLM(**kwargs)
        elif provider == 'google':
            return GoogleLLM(**kwargs)
        else:
            raise ValueError(f"Unknown provider: {provider}")
```

---

## ⚛️ Frontend Development

### Component Architecture

#### Component Hierarchy
```
App
├── AuthProvider
│   ├── Router
│   │   ├── ProtectedRoute
│   │   │   └── ChatInterface
│   │   │       ├── ChatHeader
│   │   │       ├── ChatSidebar
│   │   │       ├── MessageList
│   │   │       ├── MessageInput
│   │   │       └── FileUpload
│   │   ├── Login
│   │   └── Signup
│   └── DebugPanel (dev only)
```

#### Component Guidelines

**1. Functional Components with Hooks**
```javascript
// ✅ Good
const ChatMessage = ({ message, onEdit, onDelete }) => {
  const [isEditing, setIsEditing] = useState(false);
  const { user } = useAuth();
  
  const handleEdit = useCallback(() => {
    setIsEditing(true);
  }, []);
  
  return (
    <div className="message">
      {/* Component JSX */}
    </div>
  );
};

// ❌ Avoid class components
class ChatMessage extends Component {
  // ...
}
```

**2. Props Validation**
```javascript
import PropTypes from 'prop-types';

const ChatMessage = ({ message, onEdit, onDelete }) => {
  // Component implementation
};

ChatMessage.propTypes = {
  message: PropTypes.shape({
    id: PropTypes.string.isRequired,
    content: PropTypes.string.isRequired,
    role: PropTypes.oneOf(['user', 'assistant']).isRequired,
    timestamp: PropTypes.string.isRequired
  }).isRequired,
  onEdit: PropTypes.func,
  onDelete: PropTypes.func
};

ChatMessage.defaultProps = {
  onEdit: () => {},
  onDelete: () => {}
};
```

**3. Custom Hooks**
```javascript
// hooks/useLocalStorage.js
export const useLocalStorage = (key, initialValue) => {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });
  
  const setValue = useCallback((value) => {
    try {
      setStoredValue(value);
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  }, [key]);
  
  return [storedValue, setValue];
};
```

### State Management

#### Context Best Practices

```javascript
// contexts/ChatContext.jsx
const ChatContext = createContext();

export const useChatContext = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChatContext must be used within ChatProvider');
  }
  return context;
};

export const ChatProvider = ({ children }) => {
  const [sessions, setSessions] = useState([]);
  const [currentSession, setCurrentSession] = useState(null);
  const [messages, setMessages] = useState([]);
  
  // Memoize context value to prevent unnecessary re-renders
  const value = useMemo(() => ({
    sessions,
    currentSession,
    messages,
    createSession: (title) => {
      const newSession = { id: generateId(), title, createdAt: new Date() };
      setSessions(prev => [newSession, ...prev]);
      setCurrentSession(newSession);
    },
    selectSession: (sessionId) => {
      const session = sessions.find(s => s.id === sessionId);
      setCurrentSession(session);
      loadMessages(sessionId);
    },
    addMessage: (message) => {
      setMessages(prev => [...prev, message]);
    }
  }), [sessions, currentSession, messages]);
  
  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
};
```

### Styling Guidelines

#### Tailwind CSS Best Practices

```javascript
// ✅ Good: Responsive design with semantic classes
const ChatInterface = () => {
  return (
    <div className="flex h-screen bg-gray-50">
      <aside className="hidden md:flex md:w-64 bg-white border-r border-gray-200">
        {/* Sidebar content */}
      </aside>
      <main className="flex-1 flex flex-col">
        <header className="bg-white border-b border-gray-200 px-4 py-3">
          {/* Header content */}
        </header>
        <div className="flex-1 overflow-y-auto p-4">
          {/* Chat messages */}
        </div>
        <footer className="bg-white border-t border-gray-200 p-4">
          {/* Message input */}
        </footer>
      </main>
    </div>
  );
};

// ❌ Avoid: Inline styles and non-responsive design
const ChatInterface = () => {
  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      {/* ... */}
    </div>
  );
};
```

#### Component-Specific Styles

```css
/* App.css - Global styles */
.message-fade-in {
  animation: fadeIn 0.3s ease-in-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.typing-indicator {
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 0.4; }
  50% { opacity: 1; }
}
```

---

## 🐍 Backend Development

### FastAPI Application Structure

```python
# app/main.py
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from contextlib import asynccontextmanager

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    print("🚀 Starting Agentic RAG API...")
    yield
    # Shutdown
    print("🛑 Shutting down Agentic RAG API...")

app = FastAPI(
    title="Agentic RAG API",
    description="Enhanced RAG system with intelligent routing",
    version="1.0.0",
    lifespan=lifespan
)

# Middleware
app.add_middleware(GZipMiddleware, minimum_size=1000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("ALLOWED_ORIGINS", "*").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(chat_router, prefix="/api/v1")
app.include_router(health_router, prefix="/api/v1")
```

### Service Layer Architecture

#### Base Service Class
```python
# services/base.py
from abc import ABC, abstractmethod
from typing import Any, Dict, List, Optional

class BaseService(ABC):
    """Base class for all services."""
    
    def __init__(self, config: Dict[str, Any]):
        self.config = config
        self._initialize()
    
    @abstractmethod
    def _initialize(self) -> None:
        """Initialize service-specific resources."""
        pass
    
    @abstractmethod
    async def health_check(self) -> Dict[str, Any]:
        """Check service health status."""
        pass
```

#### RAG Service Implementation
```python
# services/rag_service.py
class RAGService(BaseService):
    """Enhanced RAG service with intelligent routing."""
    
    def _initialize(self) -> None:
        self.llm = self._create_llm()
        self.embeddings = self._create_embeddings()
        self.vector_store = None
        self.graph = self._build_graph()
    
    def _create_llm(self):
        """Create LLM instance based on configuration."""
        provider = self.config.get('llm_provider', 'groq')
        return LLMFactory.create(provider, **self.config.get('llm_config', {}))
    
    def _build_graph(self) -> StateGraph:
        """Build LangGraph workflow."""
        workflow = StateGraph(AgenticRAGState)
        
        # Add nodes
        workflow.add_node("process_files", self._process_files_node)
        workflow.add_node("route_query", self._route_query_node)
        workflow.add_node("rag_retrieval", self._rag_retrieval_node)
        workflow.add_node("web_search", self._web_search_node)
        workflow.add_node("generate_response", self._generate_response_node)
        
        # Define edges
        workflow.set_entry_point("process_files")
        workflow.add_edge("process_files", "route_query")
        workflow.add_conditional_edges(
            "route_query",
            self._should_use_rag,
            {
                "rag": "rag_retrieval",
                "web_search": "web_search",
                "direct": "generate_response"
            }
        )
        
        return workflow.compile()
    
    async def process_query(
        self, 
        messages: List[Dict[str, str]], 
        files: Optional[List[Dict[str, Any]]] = None
    ) -> Dict[str, Any]:
        """Process query through RAG system."""
        try:
            initial_state = {
                "messages": messages,
                "uploaded_files": files or [],
                "vector_store": None,
                "retriever_tool": None,
                "has_documents": bool(files),
                "query": messages[-1].get("content", "") if messages else ""
            }
            
            result = await self.graph.ainvoke(initial_state)
            return {"messages": result.get("messages", [])}
            
        except Exception as e:
            logger.error(f"Error processing query: {str(e)}")
            raise HTTPException(status_code=500, detail=str(e))
```

### Error Handling

#### Custom Exception Classes
```python
# exceptions.py
class AgenticRAGException(Exception):
    """Base exception for Agentic RAG system."""
    pass

class LLMProviderError(AgenticRAGException):
    """Error with LLM provider."""
    pass

class FileProcessingError(AgenticRAGException):
    """Error processing uploaded files."""
    pass

class VectorStoreError(AgenticRAGException):
    """Error with vector store operations."""
    pass
```

#### Global Exception Handler
```python
# app/main.py
from fastapi import Request
from fastapi.responses import JSONResponse

@app.exception_handler(AgenticRAGException)
async def agentic_rag_exception_handler(request: Request, exc: AgenticRAGException):
    return JSONResponse(
        status_code=500,
        content={
            "detail": str(exc),
            "error_type": exc.__class__.__name__,
            "timestamp": datetime.utcnow().isoformat(),
            "path": str(request.url.path)
        }
    )

@app.exception_handler(ValidationError)
async def validation_exception_handler(request: Request, exc: ValidationError):
    return JSONResponse(
        status_code=422,
        content={
            "detail": "Validation error",
            "errors": exc.errors(),
            "timestamp": datetime.utcnow().isoformat()
        }
    )
```

### Logging Configuration

```python
# utils/logging.py
import logging
import sys
from datetime import datetime
from typing import Any, Dict

class JSONFormatter(logging.Formatter):
    """Custom JSON formatter for structured logging."""
    
    def format(self, record: logging.LogRecord) -> str:
        log_entry = {
            "timestamp": datetime.utcnow().isoformat(),
            "level": record.levelname,
            "logger": record.name,
            "message": record.getMessage(),
            "module": record.module,
            "function": record.funcName,
            "line": record.lineno
        }
        
        if record.exc_info:
            log_entry["exception"] = self.formatException(record.exc_info)
        
        return json.dumps(log_entry)

def setup_logging(level: str = "INFO") -> None:
    """Setup application logging."""
    logging.basicConfig(
        level=getattr(logging, level.upper()),
        format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
        handlers=[
            logging.StreamHandler(sys.stdout),
            logging.FileHandler("app.log")
        ]
    )
    
    # Set third-party loggers to WARNING
    logging.getLogger("uvicorn").setLevel(logging.WARNING)
    logging.getLogger("httpx").setLevel(logging.WARNING)
```

---

## 🗄️ Database Development

### Supabase Integration

#### Database Service Layer
```javascript
// services/database.js
class DatabaseService {
  constructor(supabaseClient) {
    this.supabase = supabaseClient;
  }
  
  async createChatSession(userId, title) {
    const { data, error } = await this.supabase
      .from('chat_sessions')
      .insert({
        user_id: userId,
        title: title,
        created_at: new Date().toISOString()
      })
      .select()
      .single();
    
    if (error) throw new Error(`Failed to create session: ${error.message}`);
    return data;
  }
  
  async getUserSessions(userId) {
    const { data, error } = await this.supabase
      .from('chat_sessions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    
    if (error) throw new Error(`Failed to fetch sessions: ${error.message}`);
    return data;
  }
  
  async addMessage(sessionId, role, content, metadata = {}) {
    const { data, error } = await this.supabase
      .from('messages')
      .insert({
        session_id: sessionId,
        role: role,
        content: content,
        metadata: metadata,
        created_at: new Date().toISOString()
      })
      .select()
      .single();
    
    if (error) throw new Error(`Failed to add message: ${error.message}`);
    return data;
  }
}
```

#### Real-time Subscriptions
```javascript
// hooks/useRealtimeMessages.js
export const useRealtimeMessages = (sessionId) => {
  const [messages, setMessages] = useState([]);
  const { supabase } = useSupabase();
  
  useEffect(() => {
    if (!sessionId) return;
    
    // Load initial messages
    const loadMessages = async () => {
      const { data } = await supabase
        .from('messages')
        .select('*')
        .eq('session_id', sessionId)
        .order('created_at', { ascending: true });
      
      setMessages(data || []);
    };
    
    loadMessages();
    
    // Subscribe to new messages
    const subscription = supabase
      .channel(`messages:${sessionId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `session_id=eq.${sessionId}`
        },
        (payload) => {
          setMessages(prev => [...prev, payload.new]);
        }
      )
      .subscribe();
    
    return () => {
      subscription.unsubscribe();
    };
  }, [sessionId, supabase]);
  
  return messages;
};
```

### Database Migrations

#### Schema Versioning
```sql
-- migrations/001_initial_schema.sql
CREATE TABLE IF NOT EXISTS schema_migrations (
  version INTEGER PRIMARY KEY,
  applied_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User profiles table
CREATE TABLE user_profiles (
  id UUID REFERENCES auth.users PRIMARY KEY,
  email TEXT NOT NULL,
  name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Chat sessions table
CREATE TABLE chat_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users NOT NULL,
  title TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Messages table
CREATE TABLE messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID REFERENCES chat_sessions(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content TEXT NOT NULL,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert migration record
INSERT INTO schema_migrations (version) VALUES (1);
```

---

## 🧪 Testing Strategy

### Frontend Testing

#### Unit Tests with React Testing Library
```javascript
// __tests__/components/ChatMessage.test.js
import { render, screen, fireEvent } from '@testing-library/react';
import { ChatMessage } from '../ChatMessage';

describe('ChatMessage', () => {
  const mockMessage = {
    id: '1',
    role: 'user',
    content: 'Hello, world!',
    timestamp: '2025-01-20T10:00:00Z'
  };
  
  it('renders message content correctly', () => {
    render(<ChatMessage message={mockMessage} />);
    expect(screen.getByText('Hello, world!')).toBeInTheDocument();
  });
  
  it('calls onEdit when edit button is clicked', () => {
    const mockOnEdit = jest.fn();
    render(<ChatMessage message={mockMessage} onEdit={mockOnEdit} />);
    
    fireEvent.click(screen.getByRole('button', { name: /edit/i }));
    expect(mockOnEdit).toHaveBeenCalledWith(mockMessage.id);
  });
  
  it('renders markdown content correctly', () => {
    const markdownMessage = {
      ...mockMessage,
      content: '**Bold text** and `code`'
    };
    
    render(<ChatMessage message={markdownMessage} />);
    expect(screen.getByText('Bold text')).toHaveStyle('font-weight: bold');
    expect(screen.getByText('code')).toHaveClass('code');
  });
});
```

#### Integration Tests
```javascript
// __tests__/integration/ChatFlow.test.js
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ChatInterface } from '../components/ChatInterface';
import { AuthProvider } from '../contexts/AuthContext';
import { mockSupabase } from '../__mocks__/supabase';

jest.mock('../lib/supabase', () => mockSupabase);

describe('Chat Flow Integration', () => {
  const renderChatInterface = () => {
    return render(
      <AuthProvider>
        <ChatInterface />
      </AuthProvider>
    );
  };
  
  it('sends message and receives response', async () => {
    renderChatInterface();
    
    const input = screen.getByPlaceholderText(/type your message/i);
    const sendButton = screen.getByRole('button', { name: /send/i });
    
    fireEvent.change(input, { target: { value: 'Hello, AI!' } });
    fireEvent.click(sendButton);
    
    // Check that message appears in chat
    expect(screen.getByText('Hello, AI!')).toBeInTheDocument();
    
    // Wait for AI response
    await waitFor(() => {
      expect(screen.getByText(/hello! how can i help/i)).toBeInTheDocument();
    });
  });
});
```

### Backend Testing

#### Unit Tests with pytest
```python
# tests/test_rag_service.py
import pytest
from unittest.mock import Mock, patch
from app.services.agentic_rag import EnhancedAgenticRAGSystem

class TestRAGService:
    @pytest.fixture
    def rag_service(self):
        with patch('app.services.agentic_rag.init_chat_model'):
            return EnhancedAgenticRAGSystem()
    
    def test_process_query_with_simple_message(self, rag_service):
        messages = [{"role": "user", "content": "Hello"}]
        
        with patch.object(rag_service.graph, 'invoke') as mock_invoke:
            mock_invoke.return_value = {
                "messages": [{"role": "assistant", "content": "Hi there!"}]
            }
            
            result = rag_service.process_query(messages)
            
            assert "messages" in result
            assert len(result["messages"]) == 1
            assert result["messages"][0]["content"] == "Hi there!"
    
    def test_file_processing_timeout(self, rag_service):
        large_file = {"filename": "large.pdf", "content": "x" * 10000}
        
        with patch('app.services.agentic_rag.timeout') as mock_timeout:
            mock_timeout.side_effect = TimeoutError("Processing timeout")
            
            with pytest.raises(TimeoutError):
                rag_service._process_files_node({"uploaded_files": [large_file]})
```

#### API Tests with FastAPI TestClient
```python
# tests/test_api.py
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

class TestChatAPI:
    def test_chat_endpoint_success(self):
        response = client.post("/chat", json={
            "messages": [{"role": "user", "content": "Hello"}]
        })
        
        assert response.status_code == 200
        data = response.json()
        assert "messages" in data
        assert len(data["messages"]) > 0
    
    def test_chat_endpoint_validation_error(self):
        response = client.post("/chat", json={
            "messages": [{"role": "invalid", "content": "Hello"}]
        })
        
        assert response.status_code == 422
    
    def test_health_endpoint(self):
        response = client.get("/health")
        
        assert response.status_code == 200
        data = response.json()
        assert "status" in data
        assert data["status"] in ["healthy", "degraded"]
```

### End-to-End Testing

#### Playwright Tests
```javascript
// e2e/chat.spec.js
const { test, expect } = require('@playwright/test');

test.describe('Chat Application', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:3000');
  });
  
  test('user can send message and receive response', async ({ page }) => {
    // Login
    await page.fill('[data-testid="email-input"]', 'test@example.com');
    await page.fill('[data-testid="password-input"]', 'password123');
    await page.click('[data-testid="login-button"]');
    
    // Wait for chat interface
    await page.waitForSelector('[data-testid="chat-interface"]');
    
    // Send message
    await page.fill('[data-testid="message-input"]', 'Hello, AI!');
    await page.click('[data-testid="send-button"]');
    
    // Check message appears
    await expect(page.locator('text=Hello, AI!')).toBeVisible();
    
    // Wait for AI response
    await expect(page.locator('[data-testid="ai-message"]')).toBeVisible();
  });
  
  test('user can upload file and ask questions', async ({ page }) => {
    // Login and navigate to chat
    // ...
    
    // Upload file
    await page.setInputFiles('[data-testid="file-input"]', 'test-document.pdf');
    await page.click('[data-testid="upload-button"]');
    
    // Wait for processing
    await expect(page.locator('text=File processed successfully')).toBeVisible();
    
    // Ask question about file
    await page.fill('[data-testid="message-input"]', 'What is this document about?');
    await page.click('[data-testid="send-button"]');
    
    // Check AI responds with file content
    await expect(page.locator('[data-testid="ai-message"]')).toContainText('document');
  });
});
```

---

## 📏 Code Quality & Standards

### Linting Configuration

#### ESLint Configuration
```json
// .eslintrc.json
{
  "extends": [
    "react-app",
    "react-app/jest",
    "eslint:recommended",
    "@typescript-eslint/recommended"
  ],
  "rules": {
    "no-unused-vars": "error",
    "no-console": "warn",
    "prefer-const": "error",
    "react-hooks/exhaustive-deps": "warn",
    "react/prop-types": "error"
  },
  "overrides": [
    {
      "files": ["**/*.test.js", "**/*.spec.js"],
      "rules": {
        "no-console": "off"
      }
    }
  ]
}
```

#### Python Code Quality
```toml
# pyproject.toml
[tool.black]
line-length = 88
target-version = ['py38']
include = '\.pyi?$'

[tool.isort]
profile = "black"
multi_line_output = 3
line_length = 88

[tool.pylint.messages_control]
disable = "C0330, C0326"

[tool.mypy]
python_version = "3.8"
warn_return_any = true
warn_unused_configs = true
disallow_untyped_defs = true
```

### Pre-commit Hooks

```bash
#!/bin/sh
# .git/hooks/pre-commit

echo "🔍 Running pre-commit checks..."

# Frontend checks
echo "📦 Checking frontend code..."
cd frontend/agenticrag
npm run lint
if [ $? -ne 0 ]; then
  echo "❌ Frontend linting failed"
  exit 1
fi

npm test -- --watchAll=false
if [ $? -ne 0 ]; then
  echo "❌ Frontend tests failed"
  exit 1
fi

# Backend checks
echo "🐍 Checking backend code..."
cd ../../backend
pipenv run black --check .
if [ $? -ne 0 ]; then
  echo "❌ Python formatting check failed"
  exit 1
fi

pipenv run pylint app/
if [ $? -ne 0 ]; then
  echo "❌ Python linting failed"
  exit 1
fi

pipenv run pytest
if [ $? -ne 0 ]; then
  echo "❌ Python tests failed"
  exit 1
fi

echo "✅ All checks passed!"
```

### Documentation Standards

#### JSDoc Comments
```javascript
/**
 * Sends a chat message to the AI and returns the response
 * @param {string} content - The message content to send
 * @param {Array<File>} files - Optional files to include with the message
 * @param {string} sessionId - The chat session ID
 * @returns {Promise<Object>} The AI response object
 * @throws {Error} When the API request fails
 * @example
 * const response = await sendMessage('Hello', [], 'session-123');
 * console.log(response.content);
 */
export const sendMessage = async (content, files = [], sessionId) => {
  // Implementation
};
```

#### Python Docstrings
```python
def process_query(
    self, 
    messages: List[Dict[str, str]], 
    uploaded_files: Optional[List[Dict[str, Any]]] = None
) -> Dict[str, Any]:
    """
    Process a query through the enhanced agentic RAG system.
    
    Args:
        messages: List of conversation messages with 'role' and 'content' keys
        uploaded_files: Optional list of file data for document processing
        
    Returns:
        Dictionary containing the AI response messages
        
    Raises:
        HTTPException: When processing fails or API keys are invalid
        
    Example:
        >>> rag_system = EnhancedAgenticRAGSystem()
        >>> messages = [{"role": "user", "content": "Hello"}]
        >>> response = rag_system.process_query(messages)
        >>> print(response["messages"][0]["content"])
    """
    # Implementation
```

---

## 🐛 Debugging & Troubleshooting

### Frontend Debugging

#### Debug Panel Component
```javascript
// components/Debug/DebugPanel.jsx
const DebugPanel = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [debugInfo, setDebugInfo] = useState({});
  const { user, isAuthenticated } = useAuth();
  
  useEffect(() => {
    // Show debug panel if ?debug=true in URL
    const urlParams = new URLSearchParams(window.location.search);
    setIsVisible(urlParams.get('debug') === 'true');
  }, []);
  
  const runDiagnostics = async () => {
    const info = {
      timestamp: new Date().toISOString(),
      user: user ? { id: user.id, email: user.email } : null,
      isAuthenticated,
      localStorage: {
        sessionId: localStorage.getItem('currentSessionId'),
        theme: localStorage.getItem('theme')
      },
      environment: {
        nodeEnv: process.env.NODE_ENV,
        supabaseUrl: process.env.REACT_APP_SUPABASE_URL,
        backendUrl: process.env.REACT_APP_BACKEND_URL
      },
      browser: {
        userAgent: navigator.userAgent,
        language: navigator.language,
        cookieEnabled: navigator.cookieEnabled
      }
    };
    
    setDebugInfo(info);
  };
  
  if (!isVisible) return null;
  
  return (
    <div className="fixed bottom-4 right-4 bg-black text-white p-4 rounded-lg max-w-md">
      <h3 className="font-bold mb-2">🐛 Debug Panel</h3>
      <button onClick={runDiagnostics} className="bg-blue-500 px-2 py-1 rounded mb-2">
        Run Diagnostics
      </button>
      {debugInfo.timestamp && (
        <pre className="text-xs overflow-auto max-h-64">
          {JSON.stringify(debugInfo, null, 2)}
        </pre>
      )}
    </div>
  );
};
```

#### Error Boundary
```javascript
// components/ErrorBoundary.jsx
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }
  
  static getDerivedStateFromError(error) {
    return { hasError: true };
  }
  
  componentDidCatch(error, errorInfo) {
    this.setState({
      error: error,
      errorInfo: errorInfo
    });
    
    // Log error to monitoring service
    console.error('Error caught by boundary:', error, errorInfo);
  }
  
  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary p-8 text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">
            Something went wrong
          </h2>
          <details className="text-left bg-gray-100 p-4 rounded">
            <summary className="cursor-pointer font-semibold">
              Error Details
            </summary>
            <pre className="mt-2 text-sm">
              {this.state.error && this.state.error.toString()}
              <br />
              {this.state.errorInfo.componentStack}
            </pre>
          </details>
          <button 
            onClick={() => window.location.reload()}
            className="mt-4 bg-blue-500 text-white px-4 py-2 rounded"
          >
            Reload Page
          </button>
        </div>
      );
    }
    
    return this.props.children;
  }
}
```

### Backend Debugging

#### Debug Middleware
```python
# middleware/debug.py
import time
import logging
from fastapi import Request, Response
from starlette.middleware.base import BaseHTTPMiddleware

logger = logging.getLogger(__name__)

class DebugMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        start_time = time.time()
        
        # Log request
        logger.info(f"🔍 {request.method} {request.url.path}")
        logger.debug(f"Headers: {dict(request.headers)}")
        
        # Process request
        response = await call_next(request)
        
        # Log response
        process_time = time.time() - start_time
        logger.info(
            f"✅ {request.method} {request.url.path} "
            f"- {response.status_code} - {process_time:.3f}s"
        )
        
        # Add debug headers
        response.headers["X-Process-Time"] = str(process_time)
        response.headers["X-Debug-Mode"] = "true"
        
        return response
```

#### Health Check Endpoint
```python
# routers/health.py
from fastapi import APIRouter, HTTPException
from datetime import datetime
import psutil
import os

router = APIRouter()

@router.get("/health")
async def health_check():
    """Comprehensive health check endpoint."""
    try:
        # Check system resources
        memory = psutil.virtual_memory()
        cpu_percent = psutil.cpu_percent(interval=1)
        
        # Check external services
        services = await check_external_services()
        
        # Determine overall status
        status = "healthy"
        if any(service["status"] == "error" for service in services.values()):
            status = "degraded"
        
        return {
            "status": status,
            "timestamp": datetime.utcnow().isoformat(),
            "version": os.getenv("APP_VERSION", "1.0.0"),
            "services": services,
            "system": {
                "memory_usage": f"{memory.percent}%",
                "cpu_usage": f"{cpu_percent}%",
                "disk_usage": f"{psutil.disk_usage('/').percent}%"
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Health check failed: {str(e)}")

async def check_external_services():
    """Check status of external services."""
    services = {}
    
    # Check LLM provider
    try:
        # Test Groq API
        services["llm"] = {
            "status": "connected",
            "provider": "groq",
            "model": "openai/gpt-oss-20b"
        }
    except Exception as e:
        services["llm"] = {
            "status": "error",
            "error": str(e)
        }
    
    # Check search provider
    try:
        # Test Tavily API
        services["search"] = {
            "status": "connected",
            "provider": "tavily"
        }
    except Exception as e:
        services["search"] = {
            "status": "error",
            "error": str(e)
        }
    
    return services
```

---

## ⚡ Performance Optimization

### Frontend Optimization

#### Code Splitting
```javascript
// App.js
import { lazy, Suspense } from 'react';

// Lazy load components
const ChatInterface = lazy(() => import('./components/ChatInterface'));
const Login = lazy(() => import('./components/Auth/Login'));
const Signup = lazy(() => import('./components/Auth/Signup'));

function App() {
  return (
    <AuthProvider>
      <Router>
        <Suspense fallback={<div className="loading-spinner">Loading...</div>}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route 
              path="/" 
              element={
                <ProtectedRoute>
                  <ChatInterface />
                </ProtectedRoute>
              } 
            />
          </Routes>
        </Suspense>
      </Router>
    </AuthProvider>
  );
}
```

#### Memoization
```javascript
// components/MessageList.jsx
import { memo, useMemo } from 'react';

const MessageList = memo(({ messages, onEdit, onDelete }) => {
  const sortedMessages = useMemo(() => {
    return messages.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  }, [messages]);
  
  return (
    <div className="message-list">
      {sortedMessages.map(message => (
        <ChatMessage 
          key={message.id}
          message={message}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
});

MessageList.displayName = 'MessageList';
```

#### Virtual Scrolling
```javascript
// components/VirtualMessageList.jsx
import { FixedSizeList as List } from 'react-window';

const VirtualMessageList = ({ messages, height = 400 }) => {
  const Row = ({ index, style }) => (
    <div style={style}>
      <ChatMessage message={messages[index]} />
    </div>
  );
  
  return (
    <List
      height={height}
      itemCount={messages.length}
      itemSize={80}
      width="100%"
    >
      {Row}
    </List>
  );
};
```

### Backend Optimization

#### Async Processing
```python
# services/async_processor.py
import asyncio
from concurrent.futures import ThreadPoolExecutor
from typing import List, Dict, Any

class AsyncFileProcessor:
    def __init__(self, max_workers: int = 4):
        self.executor = ThreadPoolExecutor(max_workers=max_workers)
    
    async def process_files_batch(self, files: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Process multiple files concurrently."""
        loop = asyncio.get_event_loop()
        
        # Create tasks for each file
        tasks = [
            loop.run_in_executor(
                self.executor, 
                self._process_single_file, 
                file_data
            )
            for file_data in files
        ]
        
        # Wait for all tasks to complete
        results = await asyncio.gather(*tasks, return_exceptions=True)
        
        # Filter out exceptions and return successful results
        return [result for result in results if not isinstance(result, Exception)]
    
    def _process_single_file(self, file_data: Dict[str, Any]) -> Dict[str, Any]:
        """Process a single file (CPU-intensive operation)."""
        # File processing logic here
        return {
            "filename": file_data["filename"],
            "chunks": 10,  # Example
            "status": "processed"
        }
```

#### Caching
```python
# utils/cache.py
from functools import wraps
from typing import Any, Callable, Dict, Optional
import hashlib
import json
import time

class MemoryCache:
    def __init__(self, ttl: int = 300):  # 5 minutes default TTL
        self.cache: Dict[str, Dict[str, Any]] = {}
        self.ttl = ttl
    
    def get(self, key: str) -> Optional[Any]:
        if key in self.cache:
            entry = self.cache[key]
            if time.time() - entry["timestamp"] < self.ttl:
                return entry["value"]
            else:
                del self.cache[key]
        return None
    
    def set(self, key: str, value: Any) -> None:
        self.cache[key] = {
            "value": value,
            "timestamp": time.time()
        }
    
    def clear(self) -> None:
        self.cache.clear()

# Global cache instance
cache = MemoryCache()

def cached(ttl: int = 300):
    """Decorator to cache function results."""
    def decorator(func: Callable) -> Callable:
        @wraps(func)
        async def wrapper(*args, **kwargs):
            # Create cache key from function name and arguments
            key_data = {
                "function": func.__name__,
                "args": args,
                "kwargs": kwargs
            }
            cache_key = hashlib.md5(
                json.dumps(key_data, sort_keys=True).encode()
            ).hexdigest()
            
            # Try to get from cache
            cached_result = cache.get(cache_key)
            if cached_result is not None:
                return cached_result
            
            # Execute function and cache result
            result = await func(*args, **kwargs)
            cache.set(cache_key, result)
            return result
        
        return wrapper
    return decorator

# Usage example
@cached(ttl=600)  # Cache for 10 minutes
async def expensive_llm_call(prompt: str) -> str:
    # Expensive LLM API call
    return await llm.generate(prompt)
```

---

## 🚀 Deployment & DevOps

### Docker Configuration

#### Frontend Dockerfile
```dockerfile
# frontend/Dockerfile
FROM node:18-alpine as build

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

#### Backend Dockerfile
```dockerfile
# backend/Dockerfile
FROM python:3.11-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY Pipfile Pipfile.lock ./
RUN pip install pipenv && pipenv install --system --deploy

# Copy application code
COPY . .

# Create non-root user
RUN useradd --create-home --shell /bin/bash app
USER app

EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

#### Docker Compose
```yaml
# docker-compose.yml
version: '3.8'

services:
  frontend:
    build:
      context: ./frontend/agenticrag
      dockerfile: Dockerfile
    ports:
      - "3000:80"
    environment:
      - REACT_APP_SUPABASE_URL=${SUPABASE_URL}
      - REACT_APP_SUPABASE_ANON_KEY=${SUPABASE_ANON_KEY}
      - REACT_APP_BACKEND_URL=http://backend:8000
    depends_on:
      - backend

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "8000:8000"
    environment:
      - GROQ_API_KEY=${GROQ_API_KEY}
      - TAVILY_API_KEY=${TAVILY_API_KEY}
      - GOOGLE_API_KEY=${GOOGLE_API_KEY}
      - OPENAI_API_KEY=${OPENAI_API_KEY}
    volumes:
      - ./backend:/app
    command: uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

  redis:
    image: redis:alpine
    ports:
      - "6379:6379"
    command: redis-server --appendonly yes
    volumes:
      - redis_data:/data

volumes:
  redis_data:
```

### CI/CD Pipeline

#### GitHub Actions
```yaml
# .github/workflows/ci-cd.yml
name: CI/CD Pipeline

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'npm'
        cache-dependency-path: frontend/agenticrag/package-lock.json
    
    - name: Setup Python
      uses: actions/setup-python@v4
      with:
        python-version: '3.11'
    
    - name: Install frontend dependencies
      working-directory: frontend/agenticrag
      run: npm ci
    
    - name: Run frontend tests
      working-directory: frontend/agenticrag
      run: npm test -- --coverage --watchAll=false
    
    - name: Install backend dependencies
      working-directory: backend
      run: |
        pip install pipenv
        pipenv install --dev
    
    - name: Run backend tests
      working-directory: backend
      run: pipenv run pytest --cov=app
    
    - name: Upload coverage reports
      uses: codecov/codecov-action@v3
      with:
        files: ./frontend/agenticrag/coverage/lcov.info,./backend/coverage.xml

  deploy:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Deploy to production
      run: |
        echo "Deploying to production..."
        # Add deployment commands here
```

---

## 🤝 Contributing Guidelines

### Getting Started

1. **Fork the Repository**
   ```bash
   git clone https://github.com/yourusername/agentic-rag-chatbot.git
   cd agentic-rag-chatbot
   ```

2. **Create Feature Branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Set Up Development Environment**
   ```bash
   ./scripts/setup-dev.sh
   ```

4. **Make Changes**
   - Follow coding standards
   - Add tests for new features
   - Update documentation

5. **Test Your Changes**
   ```bash
   # Frontend tests
   cd frontend/agenticrag
   npm test
   
   # Backend tests
   cd ../../backend
   pipenv run pytest
   ```

6. **Submit Pull Request**
   - Write clear commit messages
   - Reference related issues
   - Include screenshots for UI changes

### Code Review Process

#### Pull Request Guidelines

```markdown
## Pull Request Template

### Description
Brief description of changes made.

### Type of Change
- [ ] Bug fix (non-breaking change which fixes an issue)
- [ ] New feature (non-breaking change which adds functionality)
- [ ] Breaking change (fix or feature that would cause existing functionality to not work as expected)
- [ ] Documentation update

### Testing
- [ ] Unit tests pass
- [ ] Integration tests pass
- [ ] Manual testing completed

### Screenshots (if applicable)
[Add screenshots here]

### Checklist
- [ ] Code follows project style guidelines
- [ ] Self-review completed
- [ ] Code is commented where necessary
- [ ] Documentation updated
- [ ] No new warnings introduced
```

#### Review Criteria

1. **Code Quality**
   - Follows established patterns
   - Proper error handling
   - Adequate test coverage
   - Clear variable/function names

2. **Performance**
   - No unnecessary re-renders (React)
   - Efficient database queries
   - Proper caching implementation
   - Memory leak prevention

3. **Security**
   - Input validation
   - No hardcoded secrets
   - Proper authentication checks
   - SQL injection prevention

4. **Documentation**
   - Code comments for complex logic
   - API documentation updates
   - README updates if needed

### Commit Message Convention

```bash
# Format: <type>(<scope>): <subject>

# Types:
feat: new feature
fix: bug fix
docs: documentation changes
style: formatting, missing semicolons, etc.
refactor: code change that neither fixes a bug nor adds a feature
test: adding missing tests
chore: maintain

# Examples:
feat(chat): add file upload functionality
fix(auth): resolve login redirect issue
docs(api): update endpoint documentation
refactor(rag): optimize vector search performance
```

---

## 📚 Additional Resources

### Learning Materials

#### Frontend Technologies
- [React Documentation](https://react.dev/)
- [Tailwind CSS Guide](https://tailwindcss.com/docs)
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- [Supabase JavaScript Client](https://supabase.com/docs/reference/javascript)

#### Backend Technologies
- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [LangChain Documentation](https://python.langchain.com/)
- [LangGraph Guide](https://langchain-ai.github.io/langgraph/)
- [Pydantic Models](https://docs.pydantic.dev/)

#### AI/ML Concepts
- [RAG Systems Overview](https://arxiv.org/abs/2005.11401)
- [Vector Databases Guide](https://www.pinecone.io/learn/vector-database/)
- [Prompt Engineering](https://www.promptingguide.ai/)

### Development Tools

#### Recommended VS Code Extensions
```json
{
  "recommendations": [
    "ms-python.python",
    "ms-python.black-formatter",
    "bradlc.vscode-tailwindcss",
    "esbenp.prettier-vscode",
    "ms-vscode.vscode-eslint",
    "ms-python.pylint",
    "ms-vscode.vscode-json",
    "redhat.vscode-yaml",
    "ms-vscode.vscode-typescript-next",
    "formulahendry.auto-rename-tag",
    "christian-kohler.path-intellisense"
  ]
}
```

#### Browser Extensions for Development
- React Developer Tools
- Redux DevTools
- Supabase DevTools
- JSON Viewer

### Community & Support

- **GitHub Issues**: Report bugs and request features
- **Discussions**: Ask questions and share ideas
- **Discord**: Real-time community chat
- **Documentation**: Comprehensive guides and API reference

---

## 🔧 Troubleshooting Common Issues

### Frontend Issues

#### Build Failures
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear React build cache
npm start -- --reset-cache
```

#### Supabase Connection Issues
```javascript
// Check environment variables
console.log('Supabase URL:', process.env.REACT_APP_SUPABASE_URL);
console.log('Supabase Key:', process.env.REACT_APP_SUPABASE_ANON_KEY?.substring(0, 10) + '...');

// Test connection
const testConnection = async () => {
  try {
    const { data, error } = await supabase.from('user_profiles').select('count');
    console.log('Connection test:', { data, error });
  } catch (err) {
    console.error('Connection failed:', err);
  }
};
```

### Backend Issues

#### API Key Problems
```python
# Check environment variables
import os
print(f"GROQ_API_KEY: {'✓' if os.getenv('GROQ_API_KEY') else '✗'}")
print(f"TAVILY_API_KEY: {'✓' if os.getenv('TAVILY_API_KEY') else '✗'}")

# Test API connections
async def test_apis():
    try:
        # Test Groq
        response = await groq_client.chat.completions.create(
            messages=[{"role": "user", "content": "Hello"}],
            model="mixtral-8x7b-32768",
            max_tokens=10
        )
        print("Groq API: ✓")
    except Exception as e:
        print(f"Groq API: ✗ - {e}")
```

#### Memory Issues
```python
# Monitor memory usage
import psutil
import gc

def check_memory():
    process = psutil.Process()
    memory_info = process.memory_info()
    print(f"Memory usage: {memory_info.rss / 1024 / 1024:.2f} MB")
    
    # Force garbage collection
    gc.collect()
```

---

## 📈 Performance Monitoring

### Frontend Metrics

```javascript
// Performance monitoring
const performanceObserver = new PerformanceObserver((list) => {
  list.getEntries().forEach((entry) => {
    if (entry.entryType === 'navigation') {
      console.log('Page load time:', entry.loadEventEnd - entry.loadEventStart);
    }
    if (entry.entryType === 'measure') {
      console.log(`${entry.name}: ${entry.duration}ms`);
    }
  });
});

performanceObserver.observe({ entryTypes: ['navigation', 'measure'] });

// Measure component render time
const measureRender = (componentName, renderFunction) => {
  performance.mark(`${componentName}-start`);
  const result = renderFunction();
  performance.mark(`${componentName}-end`);
  performance.measure(
    `${componentName}-render`,
    `${componentName}-start`,
    `${componentName}-end`
  );
  return result;
};
```

### Backend Metrics

```python
# Performance monitoring middleware
import time
from fastapi import Request

@app.middleware("http")
async def performance_middleware(request: Request, call_next):
    start_time = time.time()
    response = await call_next(request)
    process_time = time.time() - start_time
    
    # Log slow requests
    if process_time > 1.0:  # Log requests taking more than 1 second
        logger.warning(
            f"Slow request: {request.method} {request.url.path} "
            f"took {process_time:.2f}s"
        )
    
    response.headers["X-Process-Time"] = str(process_time)
    return response
```

---

## 🎯 Best Practices Summary

### Frontend Best Practices

1. **Component Design**
   - Keep components small and focused
   - Use composition over inheritance
   - Implement proper prop validation
   - Memoize expensive calculations

2. **State Management**
   - Use local state when possible
   - Lift state up when needed
   - Avoid prop drilling with context
   - Implement proper error boundaries

3. **Performance**
   - Lazy load components
   - Optimize bundle size
   - Use virtual scrolling for large lists
   - Implement proper caching

### Backend Best Practices

1. **API Design**
   - Follow RESTful conventions
   - Use proper HTTP status codes
   - Implement comprehensive error handling
   - Add request/response validation

2. **Security**
   - Validate all inputs
   - Use environment variables for secrets
   - Implement proper authentication
   - Add rate limiting

3. **Performance**
   - Use async/await properly
   - Implement caching strategies
   - Optimize database queries
   - Monitor resource usage

---

## 📝 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **LangChain Team** - For the excellent RAG framework
- **Supabase Team** - For the amazing backend-as-a-service platform
- **React Team** - For the powerful frontend framework
- **FastAPI Team** - For the high-performance API framework
- **Open Source Community** - For all the amazing tools and libraries

---

*Happy coding! 🚀*