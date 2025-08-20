# Enhanced Agentic RAG FastAPI Backend

A modern FastAPI backend implementation of the Enhanced Agentic RAG system, migrated from Django to provide better performance, automatic API documentation, and modern async capabilities.

## Features

### 🚀 FastAPI Advantages
- **High Performance**: Async/await support for better concurrency
- **Automatic API Documentation**: Interactive Swagger UI and ReDoc
- **Type Safety**: Full Pydantic integration with automatic validation
- **Modern Python**: Built with Python 3.8+ features and type hints

### 🧠 Enhanced Agentic RAG System
- **Advanced Embeddings**: FastEmbed with fallback to OpenAI embeddings
- **Intelligent Re-ranking**: FlashRank for improved document relevance
- **Parallel Processing**: Concurrent file processing with timeout protection
- **Smart Routing**: Automatic decision between RAG, web search, or direct response
- **FAISS Integration**: High-performance vector similarity search

### 📁 File Processing
- **Multiple Formats**: PDF, TXT, MD file support
- **Batch Processing**: Efficient handling of multiple file uploads
- **Chunking Strategy**: Optimized text splitting for better retrieval
- **Error Handling**: Robust error recovery and timeout protection

## Project Structure

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py                 # FastAPI application entry point
│   ├── models/
│   │   ├── __init__.py
│   │   └── schemas.py          # Pydantic models for API
│   └── services/
│       ├── __init__.py
│       ├── agentic_rag.py      # Enhanced RAG system
│       └── chatbot.py          # Basic chatbot functionality
├── .env.example                # Environment variables template
├── Pipfile                     # Pipenv dependencies
├── README.md                   # This file
└── start_server.py             # Server startup script
```

## Installation

### Prerequisites
- Python 3.8+
- Pipenv

### Setup

1. **Clone and navigate to the backend directory:**
   ```bash
   cd backend
   ```

2. **Install Pipenv (if not already installed):**
   ```bash
   pip install pipenv
   ```

3. **Install dependencies using Pipenv:**
   ```bash
   pipenv install
   ```

4. **Environment Configuration:**
   Create a `.env` file in the backend directory:
   ```env
   GROQ_API_KEY=your_groq_api_key_here
   TAVILY_API_KEY=your_tavily_api_key_here
   OPENAI_API_KEY=your_openai_api_key_here  # Optional fallback
   ```

## Running the Application

### Method 1: Using the Python Script (Recommended)
```bash
pipenv shell  # Activate the virtual environment
python start_server.py
```

**With custom options:**
```bash
pipenv run python start_server.py --host 0.0.0.0 --port 8080 --no-reload
pipenv run python start_server.py --production  # Production mode with 4 workers
```

### Method 2: Direct Uvicorn with Pipenv
```bash
pipenv run uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Method 3: Production
```bash
pipenv run uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
```

## API Documentation

Once the server is running, access the interactive API documentation:

- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc
- **OpenAPI JSON**: http://localhost:8000/openapi.json

## API Endpoints

### Health Check
```http
GET /health
```
Returns the health status of the API.

### Chat Endpoint
```http
POST /api/chat
```

**Parameters:**
- `messages` (form field): JSON string of chat messages
- `files` (optional): List of uploaded files

**Request Example:**
```bash
curl -X POST "http://localhost:8000/api/chat" \
  -F "messages=[{\"type\":\"human\",\"content\":\"Hello!\"}]" \
  -F "files=@document.pdf"
```

**Response:**
```json
{
  "messages": [
    {
      "type": "ai",
      "content": "Hello! How can I help you today?"
    }
  ]
}
```

## Migration from Django

### Key Differences

| Feature | Django | FastAPI |
|---------|--------|----------|
| **Performance** | Synchronous | Async/await |
| **API Docs** | Manual (DRF) | Automatic |
| **Validation** | Django Forms/Serializers | Pydantic |
| **Type Safety** | Limited | Full type hints |
| **Dependency Injection** | Manual | Built-in |

### Migration Benefits

1. **Performance**: 2-3x faster response times with async processing
2. **Developer Experience**: Automatic API documentation and validation
3. **Type Safety**: Compile-time error detection with Pydantic
4. **Modern Architecture**: Clean separation of concerns
5. **Scalability**: Better handling of concurrent requests

## Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `GROQ_API_KEY` | Groq API key for LLM | Yes |
| `TAVILY_API_KEY` | Tavily API key for web search | Yes |
| `OPENAI_API_KEY` | OpenAI API key (fallback) | No |
| `TOKENIZERS_PARALLELISM` | Set to "false" to suppress warnings | No |

### CORS Configuration

The application is configured to accept requests from:
- `http://localhost:3000`
- `http://localhost:3001`
- `http://localhost:3002`

Modify the `allow_origins` list in `app/main.py` to add more origins.

## Development

### Using Pipenv

This project uses Pipenv for dependency management, which provides:
- Automatic virtual environment creation
- Deterministic builds with Pipfile.lock
- Better security with dependency scanning
- Simplified workflow

### Adding New Dependencies
```bash
pipenv install new-package          # Add to [packages]
pipenv install new-package --dev    # Add to [dev-packages]
```

### Activating the Environment
```bash
pipenv shell                        # Activate virtual environment
# or run commands directly:
pipenv run python script.py         # Run without activating shell
```

### Code Structure

- **`app/main.py`**: FastAPI application setup and main endpoints
- **`app/models/schemas.py`**: Pydantic models for request/response validation
- **`app/services/agentic_rag.py`**: Core RAG system implementation
- **`app/services/chatbot.py`**: Basic chatbot functionality

### Adding New Features

1. **New Endpoints**: Add to `app/main.py`
2. **New Models**: Add to `app/models/schemas.py`
3. **New Services**: Add to `app/services/`

### Testing

```bash
# Install test dependencies
pip install pytest pytest-asyncio httpx

# Run tests
pytest
```

## Deployment

### Docker (Recommended)

Create a `Dockerfile`:
```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app/ ./app/

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Production Considerations

1. **Security**: Use HTTPS in production
2. **Environment**: Set proper environment variables
3. **Monitoring**: Add logging and monitoring
4. **Scaling**: Use multiple workers or container orchestration

## Troubleshooting

### Common Issues

1. **Import Errors**: Ensure all dependencies are installed
2. **API Key Errors**: Check environment variables
3. **File Upload Issues**: Verify file size limits and formats
4. **Performance**: Monitor memory usage with large files

### Debugging

Enable debug logging:
```python
import logging
logging.basicConfig(level=logging.DEBUG)
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

This project is licensed under the MIT License.