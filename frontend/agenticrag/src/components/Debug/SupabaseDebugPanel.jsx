import React, { useState, useEffect } from 'react';
import { testSupabaseConnection } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { chatSessionsService, messagesService } from '../../services/database';

const SupabaseDebugPanel = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [testResults, setTestResults] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const { isAuthenticated } = useAuth();

  const runConnectionTest = async () => {
    setIsLoading(true);
    console.log('🔍 Running manual connection test...');
    
    try {
      const result = await testSupabaseConnection();
      setTestResults({
        success: result,
        timestamp: new Date().toLocaleTimeString(),
        details: 'Check console for detailed logs'
      });
    } catch (error) {
      setTestResults({
        success: false,
        timestamp: new Date().toLocaleTimeString(),
        error: error.message
      });
    } finally {
      setIsLoading(false);
    }
  };

  const testDatabaseOperations = async () => {
    if (!isAuthenticated) {
      console.log('❌ User not authenticated - cannot test database operations');
      return;
    }

    console.log('🧪 Testing database operations...');
    
    try {
      // Test creating a session
      const sessionResult = await chatSessionsService.createSession('Debug Test Session');
      console.log('Session creation result:', sessionResult);
      
      if (sessionResult.data) {
        // Test adding a message
        const messageResult = await messagesService.addMessage(
          sessionResult.data.id,
          'user',
          'This is a test message from the debug panel'
        );
        console.log('Message creation result:', messageResult);
        
        // Test fetching messages
        const fetchResult = await messagesService.getSessionMessages(sessionResult.data.id);
        console.log('Message fetch result:', fetchResult);
      }
      
      // Test fetching sessions
      const sessionsResult = await chatSessionsService.getSessions();
      console.log('Sessions fetch result:', sessionsResult);
      
    } catch (error) {
      console.error('❌ Database operations test failed:', error);
    }
  };

  const clearConsole = () => {
    console.clear();
    console.log('🧹 Console cleared - ready for new tests');
  };

  // Auto-hide in production and debug component mounting
  useEffect(() => {
    console.log('🔧 SupabaseDebugPanel mounted, NODE_ENV:', process.env.NODE_ENV);
    if (process.env.NODE_ENV === 'production') {
      setIsVisible(false);
    }
  }, []);

  // Debug visibility state
  useEffect(() => {
    console.log('🔧 Debug panel visibility changed:', isVisible);
  }, [isVisible]);

  if (process.env.NODE_ENV === 'production') {
    return null;
  }

  console.log('🔧 SupabaseDebugPanel render, isVisible:', isVisible, 'NODE_ENV:', process.env.NODE_ENV);

  return (
    <>
      {/* Toggle Button */}
      <button
        onClick={() => {
          console.log('🔧 Debug button clicked, current visibility:', isVisible);
          setIsVisible(!isVisible);
        }}
        className="fixed bottom-4 right-4 bg-blue-600 text-white p-3 rounded-full shadow-lg hover:bg-blue-700 transition-colors"
        title="Toggle Supabase Debug Panel"
        style={{ 
          zIndex: 9999,
          fontSize: '20px',
          width: '60px',
          height: '60px',
          border: '2px solid white'
        }}
      >
        🔧
      </button>

      {/* Debug Panel */}
      {isVisible && (
        <div className="fixed bottom-16 right-4 bg-white border border-gray-300 rounded-lg shadow-xl p-4 w-96 max-h-[80vh] overflow-y-auto" style={{ zIndex: 9998 }}>
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-bold text-lg">Supabase Debug Panel</h3>
            <button
              onClick={() => setIsVisible(false)}
              className="text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>
          </div>

          {/* Environment Status */}
          <div className="mb-4 p-2 bg-gray-50 rounded">
            <h4 className="font-semibold mb-2">🌍 Environment Status</h4>
            <div className="text-sm space-y-1">
              <div>URL: {process.env.REACT_APP_SUPABASE_URL ? '✅ Set' : '❌ Not set'}</div>
              <div>Key: {process.env.REACT_APP_SUPABASE_ANON_KEY ? '✅ Set' : '❌ Not set'}</div>
              <div>User: {isAuthenticated ? '✅ Authenticated' : '❌ Not authenticated'}</div>
            </div>
          </div>

          {/* Database Setup Status */}
          <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
            <h4 className="font-semibold mb-2 text-yellow-800">⚠️ Database Setup Required</h4>
            <div className="text-sm text-yellow-700 space-y-2">
              <p>Tables not found in your Supabase project:</p>
              <ul className="list-disc list-inside ml-2">
                <li>user_profiles</li>
                <li>chat_sessions</li>
                <li>messages</li>
              </ul>
              <div className="mt-2 p-2 bg-white rounded border">
                <p className="font-medium">📋 Quick Fix:</p>
                <ol className="list-decimal list-inside text-xs mt-1 space-y-1">
                  <li>Go to your Supabase Dashboard</li>
                  <li>Open SQL Editor</li>
                  <li>Run the schema from: <code className="bg-gray-100 px-1 rounded">supabase-schema.sql</code></li>
                </ol>
                <p className="text-xs mt-2">📖 See <code>SUPABASE_DATABASE_SETUP.md</code> for detailed instructions</p>
              </div>
            </div>
          </div>

          {/* Test Results */}
          {testResults && (
            <div className={`mb-4 p-2 rounded ${
              testResults.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
            }`}>
              <h4 className="font-semibold mb-1">
                {testResults.success ? '✅ Test Passed' : '❌ Test Failed'}
              </h4>
              <div className="text-sm text-gray-600">
                {testResults.timestamp}
              </div>
              {testResults.error && (
                <div className="text-sm text-red-600 mt-1">
                  {testResults.error}
                </div>
              )}
              <div className="text-xs text-gray-500 mt-1">
                {testResults.details}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-2">
            <button
              onClick={runConnectionTest}
              disabled={isLoading}
              className="w-full bg-blue-600 text-white py-2 px-3 rounded hover:bg-blue-700 disabled:opacity-50 text-sm"
            >
              {isLoading ? 'Testing...' : 'Test Connection'}
            </button>
            
            <button
              onClick={testDatabaseOperations}
              disabled={!isAuthenticated}
              className="w-full bg-green-600 text-white py-2 px-3 rounded hover:bg-green-700 disabled:opacity-50 text-sm"
            >
              Test Database Ops
            </button>
            
            <button
              onClick={clearConsole}
              className="w-full bg-gray-600 text-white py-2 px-3 rounded hover:bg-gray-700 text-sm"
            >
              Clear Console
            </button>
          </div>

          {/* Instructions */}
          <div className="mt-4 p-2 bg-blue-50 rounded text-xs text-blue-800">
            <strong>💡 Tip:</strong> Open browser console (F12) to see detailed logs.
            You can also run <code>window.testSupabase()</code> manually.
          </div>
        </div>
      )}
    </>
  );
};

export default SupabaseDebugPanel;