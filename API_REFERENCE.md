# 🔌 API Reference Documentation

## Overview

The Agentic RAG Chatbot API is built with FastAPI and provides endpoints for chat processing, file uploads, and system health monitoring. The API follows RESTful principles and includes automatic OpenAPI documentation.

**Base URL**: `http://localhost:8000` (development)  
**Interactive Docs**: `http://localhost:8000/docs`  
**OpenAPI Schema**: `http://localhost:8000/openapi.json`

---

## 🔐 Authentication

The API currently uses Supabase authentication on the frontend. Backend endpoints are open but can be secured with JWT tokens from Supabase.

### Future Authentication
```python
# Example of protected endpoint (not yet implemented)
from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer

security = HTTPBearer()

@app.post("/protected-endpoint")
async def protected_route(token: str = Depends(security)):
    # Verify Supabase JWT token
    pass
```

---

## 📋 Core Endpoints

### POST /chat

Process chat messages through the Enhanced Agentic RAG system.

**Endpoint**: `POST /chat`

#### Request Body

```json
{
  "messages": [
    {
      "role": "user",
      "content": "What is artificial intelligence?"
    }
  ],
  "uploaded_files": [
    {
      "filename": "document.pdf",
      "content": "base64_encoded_content",
      "file_type": "application/pdf"
    }
  ]
}
```

#### Request Schema

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `messages` | Array[Message] | Yes | Conversation history |
| `uploaded_files` | Array[FileUpload] | No | Documents to process |

**Message Object**:
```json
{
  "role": "user|assistant|system",
  "content": "string"
}
```

**FileUpload Object**:
```json
{
  "filename": "string",
  "content": "string (base64)",
  "file_type": "string (MIME type)"
}
```

#### Response

**Success (200)**:
```json
{
  "messages": [
    {
      "role": "assistant",
      "content": "Artificial intelligence (AI) refers to..."
    }
  ]
}
```

**Error (400)**:
```json
{
  "detail": "Invalid message format"
}
```

**Error (500)**:
```json
{
  "detail": "Internal server error: API key not found"
}
```

#### Example Usage

**cURL**:
```bash
curl -X POST "http://localhost:8000/chat" \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [
      {"role": "user", "content": "Explain quantum computing"}
    ]
  }'
```

**JavaScript (Axios)**:
```javascript
const response = await axios.post('http://localhost:8000/chat', {
  messages: [
    { role: 'user', content: 'What is machine learning?' }
  ]
});

console.log(response.data.messages[0].content);
```

**Python (Requests)**:
```python
import requests

response = requests.post('http://localhost:8000/chat', json={
    'messages': [
        {'role': 'user', 'content': 'Explain neural networks'}
    ]
})

print(response.json()['messages'][0]['content'])
```

---

### POST /upload

Upload and process documents for RAG integration.

**Endpoint**: `POST /upload`

#### Request

**Content-Type**: `multipart/form-data`

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `files` | File[] | Yes | Documents to upload |
| `session_id` | string | No | Chat session identifier |

#### Supported File Types

- **PDF**: `.pdf` files
- **Text**: `.txt` files
- **Markdown**: `.md` files
- **Maximum Size**: 10MB per file
- **Maximum Files**: 5 files per request

#### Response

**Success (200)**:
```json
{
  "files_processed": 2,
  "total_chunks": 45,
  "processing_time": 3.2,
  "files": [
    {
      "filename": "document.pdf",
      "size": 1024000,
      "chunks": 23,
      "status": "processed"
    },
    {
      "filename": "notes.txt",
      "size": 5120,
      "chunks": 22,
      "status": "processed"
    }
  ]
}
```

**Error (413)**:
```json
{
  "detail": "File too large. Maximum size is 10MB"
}
```

**Error (415)**:
```json
{
  "detail": "Unsupported file type. Supported: PDF, TXT, MD"
}
```

#### Example Usage

**cURL**:
```bash
curl -X POST "http://localhost:8000/upload" \
  -F "files=@document.pdf" \
  -F "files=@notes.txt" \
  -F "session_id=123e4567-e89b-12d3-a456-426614174000"
```

**JavaScript (FormData)**:
```javascript
const formData = new FormData();
formData.append('files', fileInput.files[0]);
formData.append('session_id', sessionId);

const response = await fetch('http://localhost:8000/upload', {
  method: 'POST',
  body: formData
});

const result = await response.json();
```

**Python (Requests)**:
```python
import requests

with open('document.pdf', 'rb') as f:
    files = {'files': f}
    data = {'session_id': 'session-123'}
    
    response = requests.post(
        'http://localhost:8000/upload',
        files=files,
        data=data
    )

print(response.json())
```

---

### GET /health

Health check endpoint for monitoring system status.

**Endpoint**: `GET /health`

#### Response

**Success (200)**:
```json
{
  "status": "healthy",
  "timestamp": "2025-01-20T10:30:00Z",
  "version": "1.0.0",
  "services": {
    "llm": {
      "status": "connected",
      "provider": "groq",
      "model": "openai/gpt-oss-20b"
    },
    "search": {
      "status": "connected",
      "provider": "tavily"
    },
    "embeddings": {
      "status": "connected",
      "provider": "fastembed",
      "model": "BAAI/bge-small-en-v1.5"
    }
  },
  "system": {
    "memory_usage": "45%",
    "cpu_usage": "12%",
    "uptime": "2h 15m"
  }
}
```

**Service Degraded (200)**:
```json
{
  "status": "degraded",
  "timestamp": "2025-01-20T10:30:00Z",
  "services": {
    "llm": {
      "status": "error",
      "error": "API key invalid"
    },
    "search": {
      "status": "connected",
      "provider": "tavily"
    }
  }
}
```

#### Example Usage

**cURL**:
```bash
curl -X GET "http://localhost:8000/health"
```

**JavaScript**:
```javascript
const health = await fetch('http://localhost:8000/health')
  .then(res => res.json());

if (health.status === 'healthy') {
  console.log('All systems operational');
}
```

---

## 📊 Data Models

### Pydantic Schemas

The API uses Pydantic models for request/response validation:

#### ChatRequest
```python
from pydantic import BaseModel
from typing import List, Optional

class Message(BaseModel):
    role: str  # "user", "assistant", "system"
    content: str

class FileUpload(BaseModel):
    filename: str
    content: str  # base64 encoded
    file_type: str  # MIME type

class ChatRequest(BaseModel):
    messages: List[Message]
    uploaded_files: Optional[List[FileUpload]] = []
```

#### ChatResponse
```python
class ChatResponse(BaseModel):
    messages: List[Message]
```

#### UploadResponse
```python
class FileProcessingResult(BaseModel):
    filename: str
    size: int
    chunks: int
    status: str

class UploadResponse(BaseModel):
    files_processed: int
    total_chunks: int
    processing_time: float
    files: List[FileProcessingResult]
```

#### HealthResponse
```python
class ServiceStatus(BaseModel):
    status: str
    provider: Optional[str] = None
    model: Optional[str] = None
    error: Optional[str] = None

class SystemInfo(BaseModel):
    memory_usage: str
    cpu_usage: str
    uptime: str

class HealthResponse(BaseModel):
    status: str
    timestamp: str
    version: str
    services: Dict[str, ServiceStatus]
    system: SystemInfo
```

---

## 🔄 RAG System Workflow

### Processing Pipeline

The Enhanced Agentic RAG system follows this workflow:

```mermaid
graph TD
    A[Incoming Request] --> B[Process Files]
    B --> C[Route Query]
    C --> D{Query Type?}
    D -->|Document Query| E[RAG Retrieval]
    D -->|Web Search| F[Tavily Search]
    D -->|General| G[Direct LLM]
    E --> H[Generate Response]
    F --> H
    G --> H
    H --> I[Return Response]
```

### State Management

The system uses LangGraph for state management:

```python
class AgenticRAGState(TypedDict):
    messages: Annotated[list, add_messages]
    uploaded_files: List[Dict[str, Any]]
    vector_store: Optional[Any]
    retriever_tool: Optional[Any]
    has_documents: bool
    query: Optional[str]
```

### Node Functions

1. **process_files_node**: Handles file upload and vectorization
2. **route_query_node**: Determines processing strategy
3. **rag_retrieval_node**: Performs document retrieval
4. **web_search_node**: Executes web search
5. **generate_response_node**: Creates final response

---

## ⚡ Performance Considerations

### Rate Limits

| Endpoint | Rate Limit | Window |
|----------|------------|--------|
| `/chat` | 60 requests | 1 minute |
| `/upload` | 10 requests | 1 minute |
| `/health` | 100 requests | 1 minute |

### Response Times

| Operation | Typical Time | Max Time |
|-----------|--------------|----------|
| Simple chat | 1-3 seconds | 10 seconds |
| RAG query | 2-5 seconds | 15 seconds |
| Web search | 3-7 seconds | 20 seconds |
| File upload | 5-15 seconds | 60 seconds |

### Optimization Tips

1. **Batch Requests**: Upload multiple files in single request
2. **Caching**: Responses are cached for identical queries
3. **Async Processing**: Use async/await for better concurrency
4. **Connection Pooling**: Reuse HTTP connections

---

## 🛠️ Error Handling

### HTTP Status Codes

| Code | Meaning | Description |
|------|---------|-------------|
| 200 | OK | Request successful |
| 400 | Bad Request | Invalid request format |
| 413 | Payload Too Large | File size exceeds limit |
| 415 | Unsupported Media Type | Invalid file type |
| 422 | Unprocessable Entity | Validation error |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Server error |
| 503 | Service Unavailable | External service down |

### Error Response Format

```json
{
  "detail": "Error description",
  "error_code": "SPECIFIC_ERROR_CODE",
  "timestamp": "2025-01-20T10:30:00Z",
  "path": "/chat",
  "request_id": "req_123456789"
}
```

### Common Error Codes

- `INVALID_MESSAGE_FORMAT`: Message structure is incorrect
- `FILE_TOO_LARGE`: Uploaded file exceeds size limit
- `UNSUPPORTED_FILE_TYPE`: File type not supported
- `API_KEY_MISSING`: Required API key not configured
- `RATE_LIMIT_EXCEEDED`: Too many requests
- `EXTERNAL_SERVICE_ERROR`: Third-party service unavailable

---

## 🔧 Configuration

### Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `GROQ_API_KEY` | Yes | - | Groq API key for LLM |
| `TAVILY_API_KEY` | Yes | - | Tavily API key for search |
| `GOOGLE_API_KEY` | No | - | Google Gemini API key |
| `OPENAI_API_KEY` | No | - | OpenAI API key for embeddings |
| `PORT` | No | 8000 | Server port |
| `HOST` | No | 0.0.0.0 | Server host |
| `DEBUG` | No | false | Debug mode |
| `ALLOWED_ORIGINS` | No | * | CORS allowed origins |
| `MAX_FILE_SIZE` | No | 10MB | Maximum file upload size |
| `MAX_FILES` | No | 5 | Maximum files per request |

### Model Configuration

```python
# LLM Configuration
LLM_CONFIG = {
    "model": "openai/gpt-oss-20b",
    "provider": "groq",
    "temperature": 0.1,
    "max_tokens": 4096
}

# Embedding Configuration
EMBEDDING_CONFIG = {
    "model": "BAAI/bge-small-en-v1.5",
    "provider": "fastembed",
    "dimension": 384
}

# Search Configuration
SEARCH_CONFIG = {
    "max_results": 5,
    "provider": "tavily"
}
```

---

## 🧪 Testing

### Test Endpoints

Use the interactive documentation at `http://localhost:8000/docs` to test endpoints directly in your browser.

### Example Test Cases

#### Basic Chat Test
```python
import requests

def test_basic_chat():
    response = requests.post('http://localhost:8000/chat', json={
        'messages': [{'role': 'user', 'content': 'Hello'}]
    })
    
    assert response.status_code == 200
    assert 'messages' in response.json()
    assert len(response.json()['messages']) > 0
```

#### File Upload Test
```python
def test_file_upload():
    with open('test.txt', 'w') as f:
        f.write('This is a test document.')
    
    with open('test.txt', 'rb') as f:
        response = requests.post(
            'http://localhost:8000/upload',
            files={'files': f}
        )
    
    assert response.status_code == 200
    assert response.json()['files_processed'] == 1
```

#### Health Check Test
```python
def test_health_check():
    response = requests.get('http://localhost:8000/health')
    
    assert response.status_code == 200
    assert response.json()['status'] in ['healthy', 'degraded']
```

---

## 📈 Monitoring

### Metrics Endpoints

**GET /metrics** (Future Implementation):
```json
{
  "requests_total": 1234,
  "requests_per_minute": 45,
  "average_response_time": 2.3,
  "error_rate": 0.02,
  "active_connections": 12
}
```

### Logging

The API logs all requests and responses:

```python
# Log format
{
  "timestamp": "2025-01-20T10:30:00Z",
  "level": "INFO",
  "method": "POST",
  "path": "/chat",
  "status_code": 200,
  "response_time": 2.34,
  "user_agent": "axios/1.11.0",
  "request_id": "req_123456789"
}
```

---

## 🔮 Future Enhancements

### Planned Features

1. **Authentication**: JWT token validation
2. **Rate Limiting**: Per-user rate limits
3. **Caching**: Redis-based response caching
4. **Streaming**: Server-sent events for real-time responses
5. **Webhooks**: Event notifications
6. **Analytics**: Usage analytics and insights
7. **Multi-tenancy**: Organization-based isolation

### API Versioning

Future versions will use URL versioning:
- `v1`: Current API
- `v2`: Enhanced features with authentication
- `v3`: Advanced analytics and multi-tenancy

---

*For more information, see the [complete project documentation](PROJECT_DOCUMENTATION.md).*