import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { tomorrow } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { FiSend, FiUser, FiPaperclip, FiX, FiLogOut, FiMenu, FiMessageSquare, FiTrash2 } from 'react-icons/fi';
import { RiRobot2Line } from 'react-icons/ri';
import { BsTools } from 'react-icons/bs';
import { useAuth } from '../contexts/AuthContext';
import { chatSessionsService, messagesService } from '../services/database';
import '../App.css';

function ChatInterface() {
  const { user, logout } = useAuth();
  const [messages, setMessages] = useState([{
    role: 'assistant',
    content: `Hello ${user?.name || 'there'}! I'm your AI assistant. I can help you with information, answer questions, and more. What would you like to know?`
  }]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [currentSessionId, setCurrentSessionId] = useState(null);
  const [chatSessions, setChatSessions] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  // Scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load chat sessions on component mount
  useEffect(() => {
    const loadChatSessions = async () => {
      try {
        const sessions = await chatSessionsService.getSessions(user.id);
        setChatSessions(sessions);
        
        // Try to restore the last active session from localStorage
        const savedSessionId = localStorage.getItem(`currentSessionId_${user.id}`);
        let sessionToLoad = null;
        
        if (savedSessionId && sessions.find(s => s.id === savedSessionId)) {
          // Restore the saved session if it exists
          sessionToLoad = sessions.find(s => s.id === savedSessionId);
        } else if (sessions.length > 0) {
          // Fall back to the most recent session
          sessionToLoad = sessions[0];
        }
        
        if (sessionToLoad) {
          setCurrentSessionId(sessionToLoad.id);
          localStorage.setItem(`currentSessionId_${user.id}`, sessionToLoad.id);
          await loadMessages(sessionToLoad.id);
        } else {
          await createNewSession();
        }
      } catch (error) {
        console.error('Error loading chat sessions:', error);
      }
    };

    if (user?.id) {
      loadChatSessions();
    }
  }, [user]);

  const createNewSession = async () => {
    try {
      const session = await chatSessionsService.createSession(user.id, 'New Chat');
      setCurrentSessionId(session.id);
      localStorage.setItem(`currentSessionId_${user.id}`, session.id);
      setChatSessions(prev => [session, ...prev]);
      setMessages([]);
      return session;
    } catch (error) {
      console.error('Error creating new session:', error);
      throw error;
    }
  };

  const loadMessages = async (sessionId) => {
    try {
      const messages = await messagesService.getSessionMessages(sessionId, user.id);
      setMessages(messages || []);
    } catch (error) {
      console.error('Error loading messages:', error);
      setMessages([]);
    }
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    
    // Define allowed file types
    const allowedTypes = ['.pdf', '.txt', '.md'];
    const allowedMimeTypes = ['application/pdf', 'text/plain', 'text/markdown'];
    
    // Filter files to only allow PDF, TXT, and MD
    const validFiles = [];
    const invalidFiles = [];
    
    files.forEach(file => {
      const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
      const isValidExtension = allowedTypes.includes(fileExtension);
      const isValidMimeType = allowedMimeTypes.includes(file.type) || file.type === '';
      
      if (isValidExtension && (isValidMimeType || file.type === '')) {
        validFiles.push(file);
      } else {
        invalidFiles.push(file.name);
      }
    });
    
    // Show error message for invalid files
    if (invalidFiles.length > 0) {
      alert(`❌ Invalid file type(s): ${invalidFiles.join(', ')}\n\nOnly PDF, TXT, and MD files are allowed.`);
    }
    
    // Only process valid files
    if (validFiles.length === 0) return;
    
    // Create file objects with preview URLs
    const newFiles = validFiles.map(file => ({
      name: file.name,
      type: file.type,
      size: file.size,
      file: file,
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : null
    }));
    
    setUploadedFiles(prev => [...prev, ...newFiles]);
  };
  
  const removeFile = (index) => {
    setUploadedFiles(prev => {
      const newFiles = [...prev];
      // Revoke object URL to avoid memory leaks
      if (newFiles[index].preview) {
        URL.revokeObjectURL(newFiles[index].preview);
      }
      newFiles.splice(index, 1);
      return newFiles;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() && uploadedFiles.length === 0) return;
    
    let sessionId = currentSessionId;
    if (!sessionId) {
      const newSession = await createNewSession();
      sessionId = newSession.id;
    }

    const messageText = input.trim() || 'File uploaded';
    setInput('');
    setIsLoading(true);

    try {
      // Save user message to database
      const userMessageResult = await messagesService.addMessage(
        sessionId,
        'user',
        messageText,
        user.id,
        {
          file_name: uploadedFiles.length > 0 ? uploadedFiles[0].name : null,
          file_size: uploadedFiles.length > 0 ? uploadedFiles[0].size : null
        }
      );
      
      const userMessage = userMessageResult;

      if (userMessage) {
        setMessages(prev => [...prev, userMessage]);
      }

      let response;
      
      if (uploadedFiles.length > 0) {
        // Handle file upload
        const formData = new FormData();
        
        // Prepare messages for the API
        const apiMessages = [...messages, userMessage].map(msg => ({
          type: msg.role === 'user' ? 'human' : 'ai',
          content: msg.content,
          timestamp: new Date().toISOString(),
          metadata: {}
        }));
        
        formData.append('messages', JSON.stringify(apiMessages));
        
        // Append files with the correct field name
        uploadedFiles.forEach(fileObj => {
          formData.append('files', fileObj.file);
        });
        
        try {
          const backendUrl = process.env.REACT_APP_BACKEND_URL || "http://localhost:8000";
          console.log('🚀 File Upload - Backend URL:', backendUrl);
          console.log('📁 Uploading files:', uploadedFiles.map(f => f.name));
          
          response = await axios.post(
            `${backendUrl}/api/chat/upload`,
            formData,
            {
              headers: {
                "Content-Type": "multipart/form-data",
              },
              timeout: 30000, // 30 second timeout for file uploads
            }
          );
          
          console.log('✅ File upload successful:', response.data);
          
          // Clear uploaded files after successful upload
          uploadedFiles.forEach(fileObj => {
            if (fileObj.preview) {
              URL.revokeObjectURL(fileObj.preview);
            }
          });
          setUploadedFiles([]);
        } catch (uploadError) {
          console.error('❌ File upload failed:', uploadError);
          console.error('🔍 Upload error details:', uploadError.response?.data || uploadError.message);
          // Handle upload failure gracefully
          response = {
            data: {
              messages: [{
                type: 'ai',
                content: 'I\'m sorry, but I\'m currently unable to process file uploads. Please check your connection and try again later.'
              }]
            }
          };
          // Clear uploaded files even on failure to prevent confusion
          uploadedFiles.forEach(fileObj => {
            if (fileObj.preview) {
              URL.revokeObjectURL(fileObj.preview);
            }
          });
          setUploadedFiles([]);
        }
      } else {
        // Handle regular chat
        const apiMessages = [...messages, userMessage].map(msg => ({
          type: msg.role === 'user' ? 'human' : 'ai',
          content: msg.content,
          timestamp: new Date().toISOString(),
          metadata: {}
        }));
        
        try {
          const backendUrl = process.env.REACT_APP_BACKEND_URL || "http://localhost:8000";
          console.log('💬 Chat API - Backend URL:', backendUrl);
          console.log('📦 Sending messages:', apiMessages);
          
          response = await axios.post(
            `${backendUrl}/api/chat`,
            {
              messages: apiMessages,
            },
            {
              timeout: 50000, // 50 second timeout
            }
          );
          
          console.log('✅ Chat response received:', response.data);
        } catch (apiError) {
          console.error('❌ Chat API call failed:', apiError);
          console.error('🔍 API error details:', apiError.response?.data || apiError.message);
          // Handle API failure gracefully
          response = {
            data: {
              messages: [{
                type: 'ai',
                content: 'I\'m sorry, but I\'m currently unable to connect to the backend service. Please check your connection and try again later.'
              }]
            }
          };
        }
      }

      const responseData = response.data;
      
      if (responseData.messages && responseData.messages.length > 0) {
        // Get the last message from the response
        const lastMessage = responseData.messages[responseData.messages.length - 1];
        
        const assistantResponseText = lastMessage.content;
        
        // Save assistant message to database
        const assistantMessageResult = await messagesService.addMessage(
          sessionId,
          lastMessage.type === 'tool' ? 'tool' : 'assistant',
          assistantResponseText,
          user.id
        );
        
        const assistantMessage = assistantMessageResult;
         
         if (assistantMessage) {
           setMessages(prev => [...prev, assistantMessage]);
         }
      } else {
        // Fallback for unexpected response format
        const fallbackMessageResult = await messagesService.addMessage(
          sessionId,
          'assistant',
          'I received your message, but there was an issue with the response format.',
          user.id
        );
        
        const fallbackMessage = fallbackMessageResult;
         if (fallbackMessage) {
           setMessages(prev => [...prev, fallbackMessage]);
         }
      }

      // Update session title if it's the first user message
      if (messages.length <= 1) {
        const title = messageText.length > 50 ? messageText.substring(0, 50) + '...' : messageText;
        await chatSessionsService.updateSession(currentSessionId, { title });
        setChatSessions(prev => 
          prev.map(session => 
            session.id === currentSessionId 
              ? { ...session, title }
              : session
          )
        );
      }
    } catch (error) {
      console.error('Error:', error);
      try {
        const errorMessageResult = await messagesService.addMessage(
          sessionId,
          'assistant',
          'Sorry, I encountered an error. Please try again.',
          user.id
        );
        
        const errorMessage = errorMessageResult;
        if (errorMessage) {
          setMessages(prev => [...prev, errorMessage]);
        }
      } catch (dbError) {
        console.error('Error saving error message to database:', dbError);
        // Fallback: add error message directly to state without database
        setMessages(prev => [...prev, {
          id: Date.now(),
          role: 'assistant',
          content: 'Sorry, I encountered an error. Please try again.',
          created_at: new Date().toISOString()
        }]);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
  };

  const handleSessionSelect = async (sessionId) => {
    setCurrentSessionId(sessionId);
    localStorage.setItem(`currentSessionId_${user.id}`, sessionId);
    await loadMessages(sessionId);
  };

  const handleNewChat = async () => {
    await createNewSession();
    // Close sidebar on mobile when creating new chat
    if (window.innerWidth <= 768) {
      closeSidebar();
    }
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  const deleteSession = async (sessionId, e) => {
    e.stopPropagation();
    try {
      await chatSessionsService.deleteSession(sessionId);
      setChatSessions(prev => prev.filter(session => session.id !== sessionId));
      
      // If we deleted the current session, clear localStorage and create a new one
      if (sessionId === currentSessionId) {
        localStorage.removeItem(`currentSessionId_${user.id}`);
        await createNewSession();
      }
    } catch (error) {
      console.error('Error deleting session:', error);
    }
  };

  const formatSessionTitle = (title) => {
    return title.length > 30 ? title.substring(0, 30) + '...' : title;
  };

  const formatSessionDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) {
      return 'Today';
    } else if (diffDays === 2) {
      return 'Yesterday';
    } else if (diffDays <= 7) {
      return `${diffDays - 1} days ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  return (
    <div className="claude-app">
      {/* Top Navigation */}
      <nav className="claude-nav">
        <div className="claude-nav-content">
          <div className="claude-nav-left">
            <button 
              onClick={toggleSidebar}
              className="claude-sidebar-toggle"
              title="Toggle Sidebar"
            >
              <FiMenu />
            </button>
            <div className="claude-logo">
              <div className="claude-logo-icon">🤖</div>
              <span className="claude-logo-text">CeeAi</span>
            </div>
          </div>
          <div className="claude-nav-right">
            <button 
              onClick={handleNewChat} 
              className="claude-new-chat-btn"
              title="New Chat"
            >
              + New Chat
            </button>
            <div className="claude-user-menu">
              <span className="claude-user-name">{user?.name || user?.email}</span>
              <button 
                className="claude-logout-btn"
                onClick={handleLogout}
                title="Logout"
              >
                <FiLogOut />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <div className="claude-content">
        {/* Mobile Backdrop */}
        {sidebarOpen && (
          <div 
            className="claude-sidebar-backdrop"
            onClick={closeSidebar}
          />
        )}

        {/* Sidebar */}
        <aside className={`claude-sidebar ${sidebarOpen ? 'claude-sidebar-open' : 'claude-sidebar-closed'}`}>
          <div className="claude-sidebar-header">
            <h2 className="claude-sidebar-title">Chat History</h2>
            <button 
              onClick={handleNewChat}
              className="claude-sidebar-new-chat"
              title="New Chat"
            >
              <FiMessageSquare />
            </button>
          </div>
          
          <div className="claude-sidebar-content">
            {chatSessions.length === 0 ? (
              <div className="claude-sidebar-empty">
                <p>No chat history yet</p>
              </div>
            ) : (
              <div className="claude-sessions-list">
                {chatSessions.map((session) => (
                  <div 
                    key={session.id}
                    className={`claude-session-item ${
                      session.id === currentSessionId ? 'claude-session-active' : ''
                    }`}
                    onClick={() => {
                      handleSessionSelect(session.id);
                      // Close sidebar on mobile after selecting a session
                      if (window.innerWidth <= 768) {
                        closeSidebar();
                      }
                    }}
                  >
                    <div className="claude-session-content">
                      <div className="claude-session-title">
                        {formatSessionTitle(session.title || 'New Chat')}
                      </div>
                      <div className="claude-session-date">
                        {formatSessionDate(session.updated_at || session.created_at)}
                      </div>
                    </div>
                    <button 
                      className="claude-session-delete"
                      onClick={(e) => deleteSession(session.id, e)}
                      title="Delete Chat"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Main Chat Container */}
        <main className={`claude-main ${sidebarOpen ? 'claude-main-with-sidebar' : 'claude-main-full'}`}>
        <div className="claude-chat-container">
          {/* Welcome Message for Empty State */}
          {messages.length === 0 && (
            <div className="claude-welcome">
              <div className="claude-welcome-content">
                <div className="claude-welcome-icon">
                  <RiRobot2Line />
                </div>
                <h1 className="claude-welcome-title">
                  How can I help you today?
                </h1>
                <p className="claude-welcome-subtitle">
                  I'm your AI assistant. I can help you with information, answer questions, and more.
                </p>
              </div>
            </div>
          )}

          {/* Messages */}
          <div className="claude-messages">
            {messages.filter(message => message && message.role).map((message, index) => (
              <div key={index} className={`claude-message ${message.role === 'user' ? 'claude-message-user' : 'claude-message-assistant'}`}>
                <div className="claude-message-content">
                  {/* Avatar */}
                  <div className={`claude-avatar ${message.role === 'user' ? 'claude-avatar-user' : 'claude-avatar-assistant'}`}>
                    {message.role === 'user' ? (
                      <FiUser className="claude-avatar-icon" />
                    ) : message.role === 'tool' ? (
                      <BsTools className="claude-avatar-icon" />
                    ) : (
                      <RiRobot2Line className="claude-avatar-icon" />
                    )}
                  </div>
                  
                  {/* Message text */}
                  <div className="claude-message-text">
                    <div className="message-text">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        rehypePlugins={[rehypeRaw]}
                        components={{
                          code({node, inline, className, children, ...props}) {
                            const match = /language-(\w+)/.exec(className || '')
                            return !inline && match ? (
                              <SyntaxHighlighter
                                style={tomorrow}
                                language={match[1]}
                                PreTag="div"
                                className="code-block"
                                {...props}
                              >
                                {String(children).replace(/\n$/, '')}
                              </SyntaxHighlighter>
                            ) : (
                              <code className={className} {...props}>
                                {children}
                              </code>
                            )
                          },
                          table({children}) {
                            return (
                              <div className="table-container">
                                <table className="markdown-table">{children}</table>
                              </div>
                            )
                          },
                          thead({children}) {
                            return <thead className="markdown-thead">{children}</thead>
                          },
                          tbody({children}) {
                            return <tbody className="markdown-tbody">{children}</tbody>
                          },
                          tr({children}) {
                            return <tr className="markdown-tr">{children}</tr>
                          },
                          th({children}) {
                            return <th className="markdown-th">{children}</th>
                          },
                          td({children}) {
                            return <td className="markdown-td">{children}</td>
                          },
                          blockquote({children}) {
                            return <blockquote className="markdown-blockquote">{children}</blockquote>
                          },
                          h1({children}) {
                            return <h1 className="markdown-h1">{children}</h1>
                          },
                          h2({children}) {
                            return <h2 className="markdown-h2">{children}</h2>
                          },
                          h3({children}) {
                            return <h3 className="markdown-h3">{children}</h3>
                          },
                          ul({children}) {
                            return <ul className="markdown-ul">{children}</ul>
                          },
                          ol({children}) {
                            return <ol className="markdown-ol">{children}</ol>
                          },
                          li({children}) {
                            return <li className="markdown-li">{children}</li>
                          },
                          p({children}) {
                            return <p className="markdown-p">{children}</p>
                          },
                          strong({children}) {
                            return <strong className="markdown-strong">{children}</strong>
                          },
                          em({children}) {
                            return <em className="markdown-em">{children}</em>
                          }
                        }}
                      >
                        {message.content}
                      </ReactMarkdown>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="claude-message claude-message-assistant">
                <div className="claude-message-content">
                  <div className="claude-avatar claude-avatar-assistant">
                    <RiRobot2Line className="claude-avatar-icon" />
                  </div>
                  <div className="claude-message-text">
                    <div className="claude-loading">
                      <div className="claude-loading-dot"></div>
                      <div className="claude-loading-dot"></div>
                      <div className="claude-loading-dot"></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
          
          {/* Input Area */}
          <div className="claude-input-container">
            {/* Uploaded files display above input */}
            {uploadedFiles.length > 0 && (
              <div className="input-uploaded-files">
                {uploadedFiles.map((file, index) => (
                  <div key={index} className="input-uploaded-file">
                    <FiPaperclip className="input-file-icon" />
                    <span className="input-file-name">{file.name}</span>
                    <button 
                      className="input-remove-file-btn"
                      onClick={() => removeFile(index)}
                      aria-label="Remove file"
                    >
                      <FiX />
                    </button>
                  </div>
                ))}
              </div>
            )}
            
            <div className="claude-input-wrapper">
              <form onSubmit={handleSubmit} className="claude-input-form">
                {/* Hidden file input */}
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  style={{ display: 'none' }}
                  multiple
                  accept=".pdf,.txt,.md"
                />
                
                {/* Upload button */}
                <button
                  type="button"
                  className="claude-upload-btn"
                  onClick={() => fileInputRef.current.click()}
                  disabled={isLoading}
                  title="Attach files"
                >
                  <FiPaperclip />
                </button>
                
                {/* Message input */}
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Message CeeAi..."
                  className="claude-message-input"
                  disabled={isLoading}
                />
                
                {/* Send button */}
                <button
                  type="submit"
                  className="claude-send-btn"
                  disabled={isLoading || (!input.trim() && uploadedFiles.length === 0)}
                  title="Send message"
                >
                  <FiSend />
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>
      </div>
    </div>
  );
}

export default ChatInterface;