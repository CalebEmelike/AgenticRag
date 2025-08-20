from typing import Annotated, List, Dict, Any, Optional
from typing_extensions import TypedDict
import os
import tempfile
import concurrent.futures
import functools
import numpy as np
import faiss
import traceback
from pathlib import Path

from langchain.chat_models import init_chat_model
from langchain_community.document_loaders import PyPDFLoader, TextLoader
from langchain_community.vectorstores import FAISS
from langchain_community.embeddings.fastembed import FastEmbedEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain.tools.retriever import create_retriever_tool
from langchain_core.messages import HumanMessage, AIMessage, ToolMessage
from langchain.schema import Document
from langchain_community.docstore.in_memory import InMemoryDocstore

from langgraph.graph import StateGraph, START, END
from langgraph.graph.message import add_messages
from langgraph.prebuilt import ToolNode, tools_condition
from langchain_tavily import TavilySearch

from dotenv import load_dotenv

load_dotenv()

# Set environment variable to suppress tokenizers parallelism warning
os.environ["TOKENIZERS_PARALLELISM"] = "false"

# Try to import FlashRank for re-ranking (optional)
try:
    from flashrank import Ranker, RerankRequest
    FLASHRANK_AVAILABLE = True
except ImportError:
    FLASHRANK_AVAILABLE = False
    print("FlashRank not available. Re-ranking will be skipped.")

class AgenticRAGState(TypedDict):
    messages: Annotated[list, add_messages]
    uploaded_files: List[Dict[str, Any]]
    vector_store: Optional[Any]
    retriever_tool: Optional[Any]
    has_documents: bool
    query: Optional[str]

def timeout(max_timeout):
    """Timeout decorator for file processing."""
    def timeout_decorator(item):
        @functools.wraps(item)
        def func_wrapper(*args, **kwargs):
            with concurrent.futures.ThreadPoolExecutor(max_workers=1) as executor:
                future = executor.submit(item, *args, **kwargs)
                try:
                    return future.result(max_timeout)
                except concurrent.futures.TimeoutError:
                    return [Document(page_content=f"Timeout occurred while processing file: {args[0]}", metadata={"source": str(args[0])})]
        return func_wrapper
    return timeout_decorator

def deduplicate_results(results, rerank=True):
    """Remove duplicate results based on content and source."""
    seen = set()
    unique_results = []
    for result in results:
        if rerank:
            identifier = (result['text'], str(result['meta']))
        else:
            # When not reranking, result is a tuple (doc, score)
            doc, score = result
            identifier = (doc.page_content, doc.metadata.get('source', ''))
        if identifier not in seen:
            seen.add(identifier)
            unique_results.append(result)
    return unique_results

def enhanced_index_and_rank(corpus: List[Document], query: str, top_percent: float = 70, batch_size: int = 25) -> List[Dict[str, Any]]:
    """Enhanced indexing and ranking with FastEmbed and optional FlashRank re-ranking."""
    print(f"Starting enhanced indexing and ranking for {len(corpus)} documents")
    
    # Use FastEmbed for better embeddings
    try:
        embeddings = FastEmbedEmbeddings(
            model_name='jinaai/jina-embeddings-v2-small-en', 
            max_length=512
        )
    except Exception as e:
        print(f"FastEmbed not available, falling back to OpenAI embeddings: {e}")
        from langchain_openai import OpenAIEmbeddings
        embeddings = OpenAIEmbeddings()

    try:
        # Initialize FAISS components
        index = None
        docstore = InMemoryDocstore({})
        index_to_docstore_id = {}

        # Process documents in batches for better memory management
        for i in range(0, len(corpus), batch_size):
            batch = corpus[i:i+batch_size]
            texts = [doc.page_content for doc in batch]
            metadatas = [doc.metadata for doc in batch]

            print(f"Processing batch {i // batch_size + 1} with {len(texts)} documents")

            # Embed the batch
            batch_embeddings = embeddings.embed_documents(texts)
            batch_embeddings_np = np.array(batch_embeddings, dtype=np.float32)

            if index is None:
                # Create the index with the first batch
                index = faiss.IndexFlatIP(batch_embeddings_np.shape[1])
            
            # Normalize embeddings for cosine similarity
            faiss.normalize_L2(batch_embeddings_np)

            # Add embeddings to index
            start_id = len(index_to_docstore_id)
            index.add(batch_embeddings_np)
            
            # Update docstore and mapping
            for j, (text, metadata) in enumerate(zip(texts, metadatas)):
                doc_id = f"{start_id + j}"
                docstore.add({doc_id: Document(page_content=text, metadata=metadata)})
                index_to_docstore_id[start_id + j] = doc_id

        print(f"Total documents indexed: {len(index_to_docstore_id)}")

        # Create FAISS retriever
        retriever = FAISS(embeddings, index, docstore, index_to_docstore_id)

        # Perform similarity search
        k = min(50, len(corpus))
        search_results = retriever.similarity_search_with_score(query, k=k)
        
        # Deduplicate results
        search_results = deduplicate_results(search_results, rerank=False)
        
        print(f"Retrieved {len(search_results)} documents")
        
        # Prepare passages for potential re-ranking
        passages = []
        for idx, (doc, score) in enumerate(search_results, start=1):
            try:
                passage = {
                    "id": idx,
                    "text": doc.page_content,
                    "meta": doc.metadata.get("source", "unknown"),
                    "score": float(score)
                }
                passages.append(passage)
            except Exception as e:
                print(f"Error creating passage: {str(e)}")
                continue

        # Apply re-ranking if FlashRank is available
        if FLASHRANK_AVAILABLE and len(passages) > 1:
            print("Re-ranking documents with FlashRank...")
            try:
                ranker = Ranker()
                rerank_request = RerankRequest(query=query, passages=passages)
                reranked_results = ranker.rerank(rerank_request)
                
                # Deduplicate re-ranked results
                reranked_results = deduplicate_results(reranked_results, rerank=True)
                
                # Sort by score and take top percentage
                sorted_results = sorted(reranked_results, key=lambda x: x['score'], reverse=True)
                num_results = max(1, int(len(sorted_results) * (top_percent / 100)))
                final_results = sorted_results[:num_results]
                
                print(f"Re-ranking complete. Returning top {top_percent}% ({len(final_results)} documents)")
                return final_results
                
            except Exception as e:
                print(f"Re-ranking failed, using original results: {e}")
        
        # Fallback: use original search results
        num_results = max(1, int(len(passages) * (top_percent / 100)))
        return passages[:num_results]
        
    except Exception as e:
        print(f"Error in enhanced indexing and ranking: {str(e)}")
        traceback.print_exc()
        return [{"text": "Error in indexing and ranking", "meta": "unknown", "score": 0.0}]

class EnhancedAgenticRAGSystem:
    def __init__(self):
        self.llm = init_chat_model(
            "openai/gpt-oss-20b",
            model_provider="groq",
            temperature=0.2,
            api_key=os.getenv("GROQ_API_KEY")
        )
        
        # Initialize tools
        self.tavily_search = TavilySearch(
            max_results=2,
            api_key=os.getenv("TAVILY_API_KEY")
        )
        
        # Build the graph
        self.graph = self._build_graph()
    
    def _build_graph(self):
        """Build the LangGraph workflow."""
        workflow = StateGraph(AgenticRAGState)
        
        # Add nodes
        workflow.add_node("process_files", self._process_files_node)
        workflow.add_node("route_query", self._route_query_node)
        workflow.add_node("rag_retrieval", self._rag_retrieval_node)
        workflow.add_node("web_search", self._web_search_node)
        workflow.add_node("generate_response", self._generate_response_node)
        
        # Add edges
        workflow.add_edge(START, "process_files")
        workflow.add_edge("process_files", "route_query")
        
        # Conditional routing
        workflow.add_conditional_edges(
            "route_query",
            self._should_use_rag,
            {
                "rag": "rag_retrieval",
                "web": "web_search", 
                "direct": "generate_response"
            }
        )
        
        workflow.add_edge("rag_retrieval", "generate_response")
        workflow.add_edge("web_search", "generate_response")
        workflow.add_edge("generate_response", END)
        
        return workflow.compile()
    
    @timeout(30)
    def _process_single_file(self, file_info: Dict[str, Any]) -> List[Document]:
        """Process a single file with timeout protection."""
        try:
            file_path = Path(file_info['path'])
            file_name = file_info['name']
            
            print(f"Processing file: {file_name}")
            
            # Load document based on file type
            if file_path.suffix.lower() == '.pdf':
                loader = PyPDFLoader(str(file_path))
            elif file_path.suffix.lower() in ['.txt', '.md']:
                loader = TextLoader(str(file_path), encoding='utf-8')
            else:
                return [Document(
                    page_content=f"Unsupported file type: {file_path.suffix}",
                    metadata={"source": file_name, "type": "error"}
                )]
            
            documents = loader.load()
            
            # Enhanced text splitting
            text_splitter = RecursiveCharacterTextSplitter(
                chunk_size=1000,
                chunk_overlap=200,
                length_function=len,
                separators=["\n\n", "\n", ". ", " ", ""]
            )
            
            split_docs = text_splitter.split_documents(documents)
            
            # Add file metadata
            for doc in split_docs:
                doc.metadata.update({
                    "source": file_name,
                    "file_type": file_path.suffix.lower(),
                    "chunk_id": f"{file_name}_{split_docs.index(doc)}"
                })
            
            print(f"Successfully processed {file_name}: {len(split_docs)} chunks")
            return split_docs
            
        except Exception as e:
            print(f"Error processing file {file_info.get('name', 'unknown')}: {str(e)}")
            return [Document(
                page_content=f"Error processing file: {str(e)}",
                metadata={"source": file_info.get('name', 'unknown'), "type": "error"}
            )]
    
    def _process_files_node(self, state: AgenticRAGState):
        """Process uploaded files with parallel processing."""
        uploaded_files = state.get("uploaded_files", [])
        
        if not uploaded_files:
            return {
                "has_documents": False,
                "vector_store": None,
                "retriever_tool": None
            }
        
        try:
            print(f"Processing {len(uploaded_files)} files...")
            
            # Process files in parallel
            all_documents = []
            with concurrent.futures.ThreadPoolExecutor(max_workers=min(len(uploaded_files), 3)) as executor:
                futures = [executor.submit(self._process_single_file, file_info) for file_info in uploaded_files]
                
                for future in concurrent.futures.as_completed(futures):
                    try:
                        documents = future.result()
                        all_documents.extend(documents)
                    except Exception as e:
                        print(f"Error in file processing future: {e}")
                        continue
            
            if not all_documents:
                return {
                    "has_documents": False,
                    "vector_store": None,
                    "retriever_tool": None
                }
            
            print(f"Total documents processed: {len(all_documents)}")
            
            # Create enhanced vector store
            try:
                embeddings = FastEmbedEmbeddings(
                    model_name='jinaai/jina-embeddings-v2-small-en',
                    max_length=512
                )
            except Exception:
                from langchain_openai import OpenAIEmbeddings
                embeddings = OpenAIEmbeddings()
            
            vector_store = FAISS.from_documents(all_documents, embeddings)
            
            # Create retriever tool
            retriever = vector_store.as_retriever(
                search_type="similarity",
                search_kwargs={"k": 10}
            )
            
            retriever_tool = create_retriever_tool(
                retriever,
                "document_retriever",
                "Retrieves relevant information from uploaded documents"
            )
            
            return {
                "has_documents": True,
                "vector_store": vector_store,
                "retriever_tool": retriever_tool
            }
            
        except Exception as e:
            print(f"Error in file processing: {str(e)}")
            traceback.print_exc()
            return {
                "has_documents": False,
                "vector_store": None,
                "retriever_tool": None
            }
    
    def _route_query_node(self, state: AgenticRAGState):
        """Route the query based on available documents and query type."""
        messages = state.get("messages", [])
        has_documents = state.get("has_documents", False)
        
        if not messages:
            return {"query": ""}
        
        # Extract the latest user message
        latest_message = None
        for msg in reversed(messages):
            if hasattr(msg, 'type') and msg.type == 'human':
                latest_message = msg.content
                break
            elif isinstance(msg, dict) and msg.get('role') == 'user':
                latest_message = msg.get('content', '')
                break
        
        query = latest_message or ""
        return {"query": query}
    
    def _should_use_rag(self, state: AgenticRAGState):
        """Determine routing based on documents and query type."""
        has_documents = state.get("has_documents", False)
        query = state.get("query", "").lower()
        
        # Keywords that suggest web search
        web_keywords = ["current", "latest", "recent", "news", "today", "2024", "2025", "weather", "stock", "price"]
        
        if has_documents and not any(keyword in query for keyword in web_keywords):
            return "rag"
        elif any(keyword in query for keyword in web_keywords):
            return "web"
        else:
            return "direct"
    
    def _rag_retrieval_node(self, state: AgenticRAGState):
        """Enhanced RAG retrieval with re-ranking."""
        query = state.get("query", "")
        vector_store = state.get("vector_store")
        
        if not vector_store or not query:
            return {"messages": [AIMessage(content="No documents available for retrieval.")]}
        
        try:
            # Get all documents from vector store
            all_docs = []
            retriever = vector_store.as_retriever(search_kwargs={"k": 100})  # Get more docs for re-ranking
            retrieved_docs = retriever.invoke(query)
            
            # Convert to Document objects if needed
            for doc in retrieved_docs:
                if hasattr(doc, 'page_content'):
                    all_docs.append(doc)
            
            if not all_docs:
                return {"messages": [AIMessage(content="No relevant documents found.")]}
            
            # Apply enhanced indexing and ranking
            ranked_results = enhanced_index_and_rank(all_docs, query, top_percent=70)
            
            # Format context
            context_parts = []
            for i, result in enumerate(ranked_results[:5], 1):  # Top 5 results
                text = result.get('text', '')
                source = result.get('meta', 'unknown')
                score = result.get('score', 0.0)
                context_parts.append(f"Document {i} (Score: {score:.3f}, Source: {source}):\n{text}\n")
            
            context = "\n".join(context_parts)
            
            # Generate response with context
            prompt = f"""Based on the following context from uploaded documents, please answer the user's question: "{query}"

Context:
{context}

Please provide a comprehensive answer based on the context above. If the context doesn't contain enough information to fully answer the question, please indicate what information is missing."""
            
            response = self.llm.invoke([HumanMessage(content=prompt)])
            
            return {"messages": [response]}
            
        except Exception as e:
            print(f"Error in RAG retrieval: {str(e)}")
            traceback.print_exc()
            return {"messages": [AIMessage(content=f"Error during document retrieval: {str(e)}")]}
    
    def _web_search_node(self, state: AgenticRAGState):
        """Perform web search for current information."""
        query = state.get("query", "")
        
        if not query:
            return {"messages": [AIMessage(content="No query provided for web search.")]}
        
        try:
            search_results = self.tavily_search.invoke({"query": query})
            
            # Format search results
            context_parts = []
            for i, result in enumerate(search_results[:3], 1):
                if isinstance(result, dict):
                    title = result.get('title', 'No title')
                    content = result.get('content', 'No content')
                    url = result.get('url', 'No URL')
                    context_parts.append(f"Result {i}:\nTitle: {title}\nContent: {content}\nSource: {url}\n")
            
            context = "\n".join(context_parts)
            
            # Generate response with web context
            prompt = f"""Based on the following web search results, please answer the user's question: "{query}"

Search Results:
{context}

Please provide a comprehensive answer based on the search results above."""
            
            response = self.llm.invoke([HumanMessage(content=prompt)])
            
            return {"messages": [response]}
            
        except Exception as e:
            print(f"Error in web search: {str(e)}")
            return {"messages": [AIMessage(content=f"Error during web search: {str(e)}")]}
    
    def _generate_response_node(self, state: AgenticRAGState):
        """Generate final response."""
        messages = state.get("messages", [])
        query = state.get("query", "")
        
        # Check if we already have a response from RAG or web search
        for msg in reversed(messages):
            if hasattr(msg, 'type') and msg.type == 'ai':
                return {"messages": [msg]}
            elif isinstance(msg, dict) and msg.get('role') == 'assistant':
                return {"messages": [AIMessage(content=msg.get('content', ''))]}
        
        # Generate direct response if no context available
        if query:
            response = self.llm.invoke([HumanMessage(content=query)])
            return {"messages": [response]}
        
        return {"messages": [AIMessage(content="I'm ready to help! Please ask me a question.")]}
    
    def process_query(self, messages: list, uploaded_files: List[Dict[str, Any]] = None):
        """Process a query through the enhanced agentic RAG system."""
        try:
            initial_state = {
                "messages": messages,
                "uploaded_files": uploaded_files or [],
                "vector_store": None,
                "retriever_tool": None,
                "has_documents": False,
                "query": ""
            }
            
            result = self.graph.invoke(initial_state)
            response_messages = result.get("messages", [])
            
            # Return in the expected format for FastAPI views
            return {"messages": response_messages}
            
        except Exception as e:
            print(f"Error in enhanced agentic RAG processing: {str(e)}")
            traceback.print_exc()
            return {"messages": [AIMessage(content=f"Error processing query: {str(e)}")]}

def get_enhanced_agentic_rag_response(messages: list, uploaded_files: List[Dict[str, Any]] = None):
    """Entry point for FastAPI views."""
    # Create a new instance for each request to avoid state persistence
    rag_system = EnhancedAgenticRAGSystem()
    return rag_system.process_query(messages, uploaded_files)