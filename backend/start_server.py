#!/usr/bin/env python3
"""
Startup script for the Enhanced Agentic RAG FastAPI backend.

This script provides an easy way to start the FastAPI server with
appropriate configuration for development or production.
"""

import os
import sys
import argparse
from pathlib import Path

def check_environment():
    """Check if required environment variables are set."""
    required_vars = ['GROQ_API_KEY', 'TAVILY_API_KEY']
    missing_vars = []
    
    for var in required_vars:
        if not os.getenv(var):
            missing_vars.append(var)
    
    if missing_vars:
        print("❌ Missing required environment variables:")
        for var in missing_vars:
            print(f"   - {var}")
        print("\n💡 Please set these in your .env file or environment.")
        print("   You can copy .env.example to .env and fill in the values.")
        return False
    
    print("✅ Environment variables configured")
    return True

def check_dependencies():
    """Check if required dependencies are installed."""
    required_packages = [
        'fastapi',
        'uvicorn',
        'langchain',
        'langgraph'
    ]
    
    missing_packages = []
    for package in required_packages:
        try:
            __import__(package)
        except ImportError:
            missing_packages.append(package)
    
    if missing_packages:
        print(f"❌ Missing required packages: {', '.join(missing_packages)}")
        print("\n📦 Install them using Pipenv:")
        print("   pipenv install")
        print("\n   Or if you prefer pip:")
        print(f"   pip install {' '.join(missing_packages)}")
        return False
    
    print("✅ All required dependencies are installed")
    return True

def start_server(host="0.0.0.0", port=8000, reload=True, workers=1):
    """Start the FastAPI server."""
    import uvicorn
    
    print(f"🚀 Starting FastAPI server...")
    print(f"   Host: {host}")
    print(f"   Port: {port}")
    print(f"   Reload: {reload}")
    print(f"   Workers: {workers}")
    print(f"\n📖 API Documentation will be available at:")
    print(f"   Swagger UI: http://{host}:{port}/docs")
    print(f"   ReDoc: http://{host}:{port}/redoc")
    print(f"\n🔗 API Endpoint: http://{host}:{port}/api/chat")
    print(f"\n⏹️  Press Ctrl+C to stop the server\n")
    
    try:
        if workers > 1 and reload:
            print("⚠️  Warning: Using reload=False with multiple workers")
            reload = False
            
        uvicorn.run(
            "app.main:app",
            host=host,
            port=port,
            reload=reload,
            workers=workers if not reload else 1
        )
    except KeyboardInterrupt:
        print("\n👋 Server stopped")
    except Exception as e:
        print(f"❌ Error starting server: {e}")
        sys.exit(1)

def main():
    """Main entry point."""
    parser = argparse.ArgumentParser(
        description="Start the Enhanced Agentic RAG FastAPI backend"
    )
    parser.add_argument(
        "--host", 
        default="0.0.0.0", 
        help="Host to bind to (default: 0.0.0.0)"
    )
    parser.add_argument(
        "--port", 
        type=int, 
        default=8000, 
        help="Port to bind to (default: 8000)"
    )
    parser.add_argument(
        "--no-reload", 
        action="store_true", 
        help="Disable auto-reload (default: enabled in dev mode)"
    )
    parser.add_argument(
        "--workers", 
        type=int, 
        default=1, 
        help="Number of worker processes (default: 1)"
    )
    parser.add_argument(
        "--production", 
        action="store_true", 
        help="Run in production mode (no reload, multiple workers)"
    )
    parser.add_argument(
        "--skip-checks", 
        action="store_true", 
        help="Skip environment and dependency checks"
    )
    
    args = parser.parse_args()
    
    print("🔧 Enhanced Agentic RAG FastAPI Backend")
    print("=" * 40)
    
    # Run checks unless skipped
    if not args.skip_checks:
        if not check_dependencies():
            sys.exit(1)
        
        if not check_environment():
            sys.exit(1)
    
    # Configure for production or development
    if args.production:
        reload = False
        workers = args.workers if args.workers > 1 else 4
        print("🏭 Running in production mode")
    else:
        reload = not args.no_reload
        workers = 1
        print("🛠️  Running in development mode")
    
    # Start the server
    start_server(
        host=args.host,
        port=args.port,
        reload=reload,
        workers=workers
    )

if __name__ == "__main__":
    # Change to the script's directory
    script_dir = Path(__file__).parent
    os.chdir(script_dir)
    
    # Load environment variables
    try:
        from dotenv import load_dotenv
        load_dotenv()
    except ImportError:
        pass
    
    main()