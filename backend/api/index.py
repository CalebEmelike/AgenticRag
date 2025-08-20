from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any
import os
from openai import OpenAI
from groq import Groq

app = FastAPI(
    title="Enhanced Agentic RAG API",
    description="FastAPI backend for enhanced agentic RAG system",
    version="1.0.0"
)

# CORS middleware configuration
allowed_origins = [
    "http://localhost:3000",
    "http://localhost:3001", 
    "http://localhost:3002",
    "https://agentic-rag-chatbot-frontend.vercel.app",
    "https://*.vercel.app",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic models
class Message(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    messages: List[Message]
    model: str = "gpt-3.5-turbo"

class ChatResponse(BaseModel):
    response: str
    model_used: str

@app.get("/")
async def root():
    return {"message": "Enhanced Agentic RAG API is running"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

@app.post("/api/chat", response_model=ChatResponse)
async def chat_endpoint(request: ChatRequest):
    """
    Simple chat endpoint using OpenAI or Groq API
    """
    try:
        # Get the last message content
        if not request.messages:
            raise HTTPException(status_code=400, detail="No messages provided")
        
        last_message = request.messages[-1].content
        
        # Try Groq first (faster and cheaper)
        groq_api_key = os.getenv("GROQ_API_KEY")
        if groq_api_key:
            try:
                client = Groq(api_key=groq_api_key)
                response = client.chat.completions.create(
                    model="llama3-8b-8192",
                    messages=[{"role": msg.role, "content": msg.content} for msg in request.messages],
                    max_tokens=1000,
                    temperature=0.7
                )
                return ChatResponse(
                    response=response.choices[0].message.content,
                    model_used="llama3-8b-8192"
                )
            except Exception as e:
                print(f"Groq API error: {e}")
        
        # Fallback to OpenAI
        openai_api_key = os.getenv("OPENAI_API_KEY")
        if openai_api_key:
            try:
                client = OpenAI(api_key=openai_api_key)
                response = client.chat.completions.create(
                    model="gpt-3.5-turbo",
                    messages=[{"role": msg.role, "content": msg.content} for msg in request.messages],
                    max_tokens=1000,
                    temperature=0.7
                )
                return ChatResponse(
                    response=response.choices[0].message.content,
                    model_used="gpt-3.5-turbo"
                )
            except Exception as e:
                print(f"OpenAI API error: {e}")
        
        # If no API keys available, return a simple response
        return ChatResponse(
            response="I'm a simple chatbot. Please configure API keys for full functionality.",
            model_used="fallback"
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing request: {str(e)}")

# For Vercel deployment
handler = app