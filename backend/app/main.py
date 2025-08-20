from fastapi import FastAPI, File, UploadFile, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from typing import List, Optional, Dict, Any
import tempfile
import os
from pathlib import Path
import json
import traceback

from .services.agentic_rag import get_enhanced_agentic_rag_response
from .services.chatbot import get_chatbot_response
from .models.schemas import ChatRequest, ChatResponse, MessageSchema

app = FastAPI(
    title="Enhanced Agentic RAG API",
    description="FastAPI backend for enhanced agentic RAG system with file upload support",
    version="1.0.0"
)

# CORS middleware configuration
allowed_origins = [
    "http://localhost:3000",
    "http://localhost:3001", 
    "http://localhost:3002",
    "https://agentic-rag-chatbot-frontend.vercel.app",  # Production frontend URL
    "https://agentic-rag-chatbot-blue.vercel.app",  # Current Vercel deployment
    "https://*.vercel.app",  # Allow all Vercel preview deployments
    "https://*.railway.app",  # Allow Railway deployments
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "Enhanced Agentic RAG API is running"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

@app.post("/api/chat", response_model=ChatResponse)
async def chat_endpoint(request: ChatRequest):
    """
    Chat endpoint for text-only messages (JSON requests).
    """
    try:
        parsed_messages = [msg.dict() for msg in request.messages]
        uploaded_files = []
        temp_files = []
        
        # Check if query is file-related
        last_message = parsed_messages[-1] if parsed_messages else {}
        query = last_message.get('content', '').lower()
        
        file_keywords = ['file', 'document', 'pdf', 'upload', 'analyze', 'summary']
        is_file_related = any(keyword in query for keyword in file_keywords)
        
        if is_file_related:
            response = get_enhanced_agentic_rag_response(parsed_messages, [])
        else:
            response = get_chatbot_response(parsed_messages)
        
        # Serialize response messages
        serialized_messages = []
        for msg in response.get('messages', []):
            serialized_messages.append(serialize_message(msg))
        
        return ChatResponse(messages=serialized_messages)
                    
    except json.JSONDecodeError:
        raise HTTPException(status_code=400, detail="Invalid JSON in messages")
    except Exception as e:
        print(f"Error in chat endpoint: {str(e)}")
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@app.post("/api/chat/upload", response_model=ChatResponse)
async def chat_upload_endpoint(
    messages: str = Form(...),
    files: List[UploadFile] = File(...)
):
    """
    Chat endpoint for messages with file uploads (form data).
    """
    try:
        # Parse messages from form data
        parsed_messages = json.loads(messages)
        uploaded_files = []
        temp_files = []
        
        # Handle file uploads
        for file in files:
            if file.filename:
                # Create temporary file
                temp_file = tempfile.NamedTemporaryFile(delete=False, suffix=Path(file.filename).suffix)
                temp_files.append(temp_file.name)
                
                # Write uploaded content to temp file
                content = await file.read()
                temp_file.write(content)
                temp_file.close()
                
                uploaded_files.append({
                    'name': file.filename,
                    'path': temp_file.name,
                    'size': len(content)
                })
        
        try:
            # Process with enhanced agentic RAG
            response = get_enhanced_agentic_rag_response(parsed_messages, uploaded_files)
            
            # Serialize response messages
            serialized_messages = []
            for msg in response.get('messages', []):
                serialized_messages.append(serialize_message(msg))
            
            return ChatResponse(messages=serialized_messages)
            
        finally:
            # Clean up temporary files
            for temp_file_path in temp_files:
                try:
                    os.unlink(temp_file_path)
                except OSError:
                    pass
                    
    except json.JSONDecodeError:
        raise HTTPException(status_code=400, detail="Invalid JSON in messages")
    except Exception as e:
        print(f"Error in chat upload endpoint: {str(e)}")
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

def serialize_message(message):
    """
    Serialize LangChain message objects to dictionaries.
    """
    if hasattr(message, 'type') and hasattr(message, 'content'):
        return {
            'type': message.type,
            'content': message.content
        }
    elif isinstance(message, dict):
        return message
    else:
        return {
            'type': 'ai',
            'content': str(message)
        }

if __name__ == "__main__":
    import uvicorn
    # port = int(os.getenv("PORT", 8080))
    uvicorn.run(app, host="0.0.0.0", port=8080)