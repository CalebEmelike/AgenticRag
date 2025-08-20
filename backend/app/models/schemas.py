from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime

class MessageSchema(BaseModel):
    """Schema for individual chat messages."""
    type: str = Field(..., description="Message type (human, ai, system)")
    content: str = Field(..., description="Message content")
    timestamp: Optional[datetime] = Field(default=None, description="Message timestamp")
    metadata: Optional[Dict[str, Any]] = Field(default=None, description="Additional metadata")

class ChatRequest(BaseModel):
    """Schema for chat requests."""
    messages: List[MessageSchema] = Field(..., description="List of chat messages")
    files: Optional[List[Dict[str, Any]]] = Field(default=None, description="Uploaded files metadata")
    settings: Optional[Dict[str, Any]] = Field(default=None, description="Chat settings")

class ChatResponse(BaseModel):
    """Schema for chat responses."""
    messages: List[MessageSchema] = Field(..., description="Response messages")
    metadata: Optional[Dict[str, Any]] = Field(default=None, description="Response metadata")
    processing_time: Optional[float] = Field(default=None, description="Processing time in seconds")

class FileUploadSchema(BaseModel):
    """Schema for file upload metadata."""
    name: str = Field(..., description="Original filename")
    path: str = Field(..., description="Temporary file path")
    size: int = Field(..., description="File size in bytes")
    content_type: Optional[str] = Field(default=None, description="MIME type")
    upload_timestamp: Optional[datetime] = Field(default=None, description="Upload timestamp")

class HealthCheckResponse(BaseModel):
    """Schema for health check responses."""
    status: str = Field(..., description="Service status")
    timestamp: datetime = Field(default_factory=datetime.utcnow, description="Check timestamp")
    version: Optional[str] = Field(default="1.0.0", description="API version")

class ErrorResponse(BaseModel):
    """Schema for error responses."""
    error: str = Field(..., description="Error message")
    detail: Optional[str] = Field(default=None, description="Detailed error information")
    timestamp: datetime = Field(default_factory=datetime.utcnow, description="Error timestamp")
    request_id: Optional[str] = Field(default=None, description="Request identifier")