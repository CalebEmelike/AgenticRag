# 📖 User Guide - Agentic RAG Chatbot

## Table of Contents

1. [Getting Started](#getting-started)
2. [Account Setup](#account-setup)
3. [Chat Interface](#chat-interface)
4. [File Upload & Document Processing](#file-upload--document-processing)
5. [Advanced Features](#advanced-features)
6. [Tips & Best Practices](#tips--best-practices)
7. [Troubleshooting](#troubleshooting)
8. [FAQ](#faq)
9. [Keyboard Shortcuts](#keyboard-shortcuts)
10. [Privacy & Security](#privacy--security)

---

## 🚀 Getting Started

### What is Agentic RAG Chatbot?

The Agentic RAG Chatbot is an intelligent conversational AI system that combines the power of large language models with advanced document processing and web search capabilities. It can:

- **Chat naturally** with context-aware responses
- **Process documents** (PDF, TXT, DOCX) and answer questions about their content
- **Search the web** for real-time information
- **Remember conversations** across sessions
- **Provide accurate citations** for information sources

### System Requirements

- **Browser**: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- **Internet Connection**: Stable broadband connection
- **JavaScript**: Must be enabled
- **Cookies**: Must be enabled for authentication

### Quick Start

1. **Visit the Application**: Navigate to the chatbot URL
2. **Create Account**: Sign up with your email address
3. **Start Chatting**: Begin your first conversation
4. **Upload Documents** (Optional): Add files for document-based Q&A

---

## 👤 Account Setup

### Creating Your Account

1. **Navigate to Sign Up**
   - Click the "Sign Up" button on the login page
   - Or visit `/signup` directly

2. **Enter Your Information**
   ```
   Email: your-email@example.com
   Password: [Choose a strong password]
   Confirm Password: [Repeat your password]
   ```

3. **Verify Your Email**
   - Check your inbox for a verification email
   - Click the verification link
   - Return to the application and log in

### Logging In

1. **Enter Credentials**
   - Email address
   - Password

2. **Stay Logged In**
   - Check "Remember me" to stay logged in across browser sessions
   - Your session will persist even after closing the browser

### Password Reset

1. **Forgot Password**
   - Click "Forgot Password?" on the login page
   - Enter your email address
   - Check your inbox for reset instructions

2. **Create New Password**
   - Follow the link in the email
   - Enter your new password
   - Confirm the new password

---

## 💬 Chat Interface

### Interface Overview

```
┌─────────────────────────────────────────────────────────────┐
│ [≡] Agentic RAG Chatbot                    [User] [Settings] │
├─────────────────┬───────────────────────────────────────────┤
│                 │                                           │
│ Chat Sessions   │           Chat Messages                   │
│                 │                                           │
│ • New Chat      │  User: Hello, how are you?               │
│ • Session 1     │  AI: I'm doing well! How can I help?     │
│ • Session 2     │                                           │
│ • Session 3     │  User: [Type your message here...]       │
│                 │  [📎] [🎤] [📤]                          │
└─────────────────┴───────────────────────────────────────────┘
```

### Starting a New Chat

1. **Create New Session**
   - Click "+ New Chat" in the sidebar
   - Or use keyboard shortcut `Ctrl/Cmd + N`

2. **Session Naming**
   - Sessions are automatically named based on your first message
   - You can rename sessions by clicking the edit icon

### Sending Messages

1. **Type Your Message**
   - Click in the message input area
   - Type your question or message
   - Press `Enter` to send (or `Shift + Enter` for new line)

2. **Message Types**
   - **Questions**: Ask anything you want to know
   - **Instructions**: Give the AI tasks to complete
   - **Follow-ups**: Continue previous conversations
   - **Document queries**: Ask about uploaded files

### Message Features

#### Markdown Support
The AI responses support rich formatting:

- **Bold text**: `**bold**` → **bold**
- *Italic text*: `*italic*` → *italic*
- `Code`: `` `code` `` → `code`
- Lists, tables, and more

#### Code Blocks
```python
# The AI can provide code examples
def hello_world():
    print("Hello, World!")
```

#### Citations
When the AI uses web search, it provides citations:
> "According to recent studies..." [1]
> 
> [1] https://example.com/source

### Managing Chat Sessions

#### Session List
- **View All Sessions**: All your chat sessions appear in the left sidebar
- **Recent First**: Sessions are ordered by most recent activity
- **Search Sessions**: Use the search box to find specific conversations

#### Session Actions
- **Select Session**: Click any session to open it
- **Rename Session**: Click the edit icon next to the session name
- **Delete Session**: Click the delete icon (⚠️ This cannot be undone)

---

## 📎 File Upload & Document Processing

### Supported File Types

| File Type | Extension | Max Size | Notes |
|-----------|-----------|----------|---------|
| PDF | `.pdf` | 10 MB | Text-based PDFs work best |
| Text | `.txt` | 5 MB | Plain text files |
| Word | `.docx` | 10 MB | Microsoft Word documents |
| Markdown | `.md` | 5 MB | Markdown formatted text |

### Uploading Files

1. **Click Upload Button**
   - Click the paperclip icon (📎) in the message input area
   - Or drag and drop files directly into the chat

2. **Select Files**
   - Choose one or multiple files from your computer
   - Files will be uploaded and processed automatically

3. **Processing Status**
   ```
   📄 document.pdf
   ⏳ Processing... (0-30 seconds)
   ✅ Ready for questions!
   ```

### Asking Questions About Documents

Once files are processed, you can ask questions about their content:

#### Example Queries
- "What is the main topic of this document?"
- "Summarize the key points from the uploaded PDF"
- "Find information about [specific topic] in the documents"
- "What are the conclusions mentioned in the research paper?"
- "Extract all the important dates from the document"

#### Best Practices
- **Be specific**: Ask targeted questions for better results
- **Reference context**: Mention which document if you've uploaded multiple
- **Ask follow-ups**: Build on previous answers for deeper insights

### Document Management

#### Viewing Uploaded Files
- Uploaded files are shown above the message input
- Each file shows its name, size, and processing status

#### Removing Files
- Click the "×" button next to any file to remove it
- Removing files will affect future questions but not past responses

---

## 🔧 Advanced Features

### Web Search Integration

The AI can search the web for current information when needed:

#### When Web Search is Used
- Current events and news
- Recent data and statistics
- Real-time information (weather, stock prices)
- Information not in the AI's training data

#### Example Queries
- "What's the current weather in New York?"
- "Latest news about artificial intelligence"
- "Current stock price of Apple"
- "Recent developments in renewable energy"

### Intelligent Routing

The system automatically decides the best approach for each query:

1. **Document-based**: Uses uploaded files when relevant
2. **Web search**: Searches the internet for current information
3. **Direct response**: Uses AI knowledge for general questions

### Context Awareness

#### Conversation Memory
- The AI remembers the entire conversation within a session
- You can refer to previous messages: "Can you expand on that?"
- Context is maintained across file uploads and web searches

#### Multi-turn Conversations
```
User: What is machine learning?
AI: [Explains machine learning]

User: How is it different from deep learning?
AI: [Explains the difference, referencing the previous answer]

User: Can you give me an example?
AI: [Provides examples building on the conversation]
```

### Response Quality Features

#### Source Attribution
- Web search results include source URLs
- Document answers reference specific sections
- Clear distinction between AI knowledge and external sources

#### Accuracy Indicators
- High confidence: Direct, detailed answers
- Medium confidence: Qualified statements with caveats
- Low confidence: Suggestions to verify information

---

## 💡 Tips & Best Practices

### Getting Better Responses

#### 1. Be Specific and Clear
```
❌ "Tell me about this"
✅ "Summarize the main findings from the research paper I uploaded"

❌ "How do I do this?"
✅ "How do I implement user authentication in a React application?"
```

#### 2. Provide Context
```
❌ "What's the price?"
✅ "What's the current stock price of Tesla?"

❌ "Explain the process"
✅ "Explain the photosynthesis process mentioned in the biology textbook"
```

#### 3. Break Down Complex Questions
```
❌ "Tell me everything about AI, machine learning, deep learning, and how to get started"
✅ 
1. "What is artificial intelligence?"
2. "How does machine learning relate to AI?"
3. "What are the best resources for learning AI?"
```

### Document Upload Tips

#### 1. Optimize Your Documents
- **Clear text**: Ensure PDFs have selectable text, not just images
- **Good structure**: Use headings and clear formatting
- **Relevant content**: Upload only documents related to your questions

#### 2. File Organization
- **Related documents**: Upload related files together
- **Remove unnecessary files**: Clear old uploads when switching topics
- **Check file size**: Larger files take longer to process

#### 3. Question Strategy
- **Start broad**: "What is this document about?"
- **Get specific**: "What does section 3.2 say about methodology?"
- **Cross-reference**: "How does this relate to the other document?"

### Conversation Management

#### 1. Session Organization
- **Topic-based sessions**: Create new sessions for different topics
- **Descriptive names**: Rename sessions with meaningful titles
- **Regular cleanup**: Delete old sessions you no longer need

#### 2. Effective Follow-ups
- **Reference previous answers**: "Can you elaborate on point 2?"
- **Ask for examples**: "Can you give me a practical example?"
- **Request different formats**: "Can you explain this in simpler terms?"

---

## 🔧 Troubleshooting

### Common Issues

#### Login Problems

**Issue**: Can't log in with correct credentials
**Solutions**:
1. Clear browser cache and cookies
2. Try incognito/private browsing mode
3. Check if Caps Lock is on
4. Reset password if needed

**Issue**: "Invalid email or password" error
**Solutions**:
1. Double-check email spelling
2. Ensure password is entered correctly
3. Try password reset
4. Contact support if issue persists

#### File Upload Issues

**Issue**: File won't upload
**Solutions**:
1. Check file size (must be under limits)
2. Verify file type is supported
3. Try a different browser
4. Check internet connection

**Issue**: File processing takes too long
**Solutions**:
1. Wait up to 60 seconds for large files
2. Try uploading smaller files
3. Refresh the page and try again
4. Check if file is corrupted

#### Chat Issues

**Issue**: Messages not sending
**Solutions**:
1. Check internet connection
2. Refresh the page
3. Try logging out and back in
4. Clear browser cache

**Issue**: AI responses are slow
**Solutions**:
1. This is normal for complex queries
2. Simplify your question
3. Check if you're uploading large files
4. Try during off-peak hours

#### Display Issues

**Issue**: Interface looks broken
**Solutions**:
1. Refresh the page (Ctrl/Cmd + R)
2. Clear browser cache
3. Update your browser
4. Try a different browser

**Issue**: Text is too small/large
**Solutions**:
1. Use browser zoom (Ctrl/Cmd + Plus/Minus)
2. Check browser accessibility settings
3. Adjust system font size settings

### Error Messages

#### "Session expired"
- **Cause**: You've been logged out due to inactivity
- **Solution**: Log in again to continue

#### "File too large"
- **Cause**: Uploaded file exceeds size limit
- **Solution**: Compress file or upload a smaller version

#### "Processing failed"
- **Cause**: File couldn't be processed (corrupted, unsupported format)
- **Solution**: Try a different file or convert to supported format

#### "Rate limit exceeded"
- **Cause**: Too many requests in a short time
- **Solution**: Wait a few minutes before trying again

---

## ❓ FAQ

### General Questions

**Q: Is the chatbot free to use?**
A: Yes, the basic version is free. Premium features may require a subscription.

**Q: How accurate are the AI responses?**
A: The AI strives for accuracy but may occasionally make mistakes. Always verify important information from authoritative sources.

**Q: Can I use this for commercial purposes?**
A: Please check the terms of service for commercial usage guidelines.

**Q: Is my data secure?**
A: Yes, we implement industry-standard security measures. See our privacy policy for details.

### Technical Questions

**Q: Which browsers are supported?**
A: Chrome 90+, Firefox 88+, Safari 14+, and Edge 90+ are officially supported.

**Q: Can I use this on mobile devices?**
A: Yes, the interface is responsive and works on tablets and smartphones.

**Q: How long are conversations stored?**
A: Conversations are stored indefinitely unless you delete them manually.

**Q: Can I export my chat history?**
A: Currently, there's no export feature, but it's planned for future releases.

### File Upload Questions

**Q: What's the maximum file size?**
A: PDFs and Word documents: 10 MB, Text files: 5 MB

**Q: Can I upload images?**
A: Currently, only text-based documents are supported. Image support is planned.

**Q: How many files can I upload at once?**
A: You can upload multiple files, but processing time increases with more files.

**Q: Are my uploaded files stored permanently?**
A: Files are processed and then deleted. Only the extracted text is retained for the session.

### Privacy Questions

**Q: Who can see my conversations?**
A: Only you can see your conversations. They are private and encrypted.

**Q: Do you train AI models on my data?**
A: No, your conversations are not used to train AI models.

**Q: Can I delete my account and data?**
A: Yes, you can request account deletion through the settings or by contacting support.

---

## ⌨️ Keyboard Shortcuts

### Chat Navigation
- `Ctrl/Cmd + N`: Create new chat session
- `Ctrl/Cmd + Enter`: Send message
- `Shift + Enter`: New line in message input
- `Escape`: Clear message input
- `↑/↓`: Navigate through message history

### General Navigation
- `Ctrl/Cmd + R`: Refresh page
- `Ctrl/Cmd + L`: Focus on message input
- `Ctrl/Cmd + K`: Open search (if available)
- `Ctrl/Cmd + /`: Show keyboard shortcuts

### File Operations
- `Ctrl/Cmd + U`: Open file upload dialog
- `Delete`: Remove selected file

---

## 🔒 Privacy & Security

### Data Protection

#### What We Collect
- Account information (email, encrypted password)
- Chat messages and responses
- Uploaded file content (temporarily)
- Usage analytics (anonymized)

#### What We Don't Collect
- Personal files after processing
- Browsing history outside the app
- Location data
- Device information beyond browser type

### Security Measures

#### Encryption
- All data is encrypted in transit (HTTPS)
- Passwords are hashed and salted
- Database connections are encrypted

#### Access Control
- Multi-factor authentication available
- Session timeout for inactive users
- Regular security audits

### Best Practices for Users

#### Account Security
1. **Strong Passwords**: Use unique, complex passwords
2. **Regular Updates**: Change passwords periodically
3. **Secure Networks**: Avoid public Wi-Fi for sensitive conversations
4. **Log Out**: Always log out on shared computers

#### Information Sharing
1. **Sensitive Data**: Avoid sharing personal information like SSNs, credit card numbers
2. **Confidential Documents**: Be cautious with proprietary or confidential files
3. **Public Computers**: Don't save login credentials on public machines

### Compliance

- **GDPR**: Compliant with European data protection regulations
- **CCPA**: Compliant with California privacy laws
- **SOC 2**: Security controls audited annually

---

## 📞 Support & Contact

### Getting Help

#### Self-Service Options
1. **This User Guide**: Comprehensive documentation
2. **FAQ Section**: Common questions and answers
3. **Troubleshooting**: Step-by-step problem solving

#### Contact Support
- **Email**: support@agenticrag.com
- **Response Time**: 24-48 hours
- **Available**: Monday-Friday, 9 AM - 5 PM EST

#### Bug Reports
When reporting bugs, please include:
- Browser type and version
- Steps to reproduce the issue
- Screenshots (if applicable)
- Error messages (if any)

### Feature Requests

We welcome suggestions for new features:
- **GitHub Issues**: Submit feature requests
- **User Feedback**: Use the feedback form in the app
- **Community Forum**: Discuss ideas with other users

---

## 🔄 Updates & Changelog

### How Updates Work
- **Automatic**: Updates are deployed automatically
- **No Downtime**: Updates happen without service interruption
- **Notifications**: Major updates are announced in-app

### Recent Updates

#### Version 1.2.0 (Latest)
- ✨ Enhanced file processing speed
- 🔧 Improved web search accuracy
- 🎨 Updated user interface
- 🐛 Fixed session persistence issues

#### Version 1.1.0
- 📎 Added support for DOCX files
- 🔍 Improved search functionality
- 🚀 Performance optimizations
- 🔒 Enhanced security measures

### Upcoming Features
- 📱 Mobile app
- 🖼️ Image upload support
- 📊 Conversation analytics
- 🌐 Multi-language support

---

*Thank you for using Agentic RAG Chatbot! We hope this guide helps you make the most of your AI-powered conversations.* 🚀