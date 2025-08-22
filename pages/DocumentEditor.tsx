import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDocument } from '../contexts/DocumentContext';
import { useAuth } from '../contexts/AuthContext';
import DocumentHeader from '../components/DocumentHeader';
import DocumentToolbar from '../components/DocumentToolbar';
import DocumentSidebar from '../components/DocumentSidebar';
import DocumentEditor from '../components/DocumentEditor';
import CollaboratorCursors from '../components/CollaboratorCursors';
import VersionPanel from '../components/VersionPanel';
import CommentPanel from '../components/CommentPanel';

export default function DocumentEditorPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { 
    activeDocument, 
    activeUsers, 
    loading, 
    openDocument, 
    updateDocument,
    updateUserCursor 
  } = useDocument();
  
  const [showSidebar, setShowSidebar] = useState(true);
  const [showVersionPanel, setShowVersionPanel] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [documentContent, setDocumentContent] = useState('');
  const [selectedText, setSelectedText] = useState<{ start: number; end: number } | null>(null);
  const [lastSaved, setLastSaved] = useState<Date>(new Date());
  
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const autosaveTimeoutRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    if (id) {
      openDocument(id);
    }
  }, [id, openDocument]);

  useEffect(() => {
    if (activeDocument) {
      setDocumentContent(activeDocument.content);
      setLastSaved(activeDocument.updatedAt);
    }
  }, [activeDocument]);

  useEffect(() => {
    // Auto-save functionality
    if (autosaveTimeoutRef.current) {
      clearTimeout(autosaveTimeoutRef.current);
    }

    autosaveTimeoutRef.current = setTimeout(() => {
      if (activeDocument && documentContent !== activeDocument.content) {
        updateDocument(activeDocument.id, documentContent);
        setLastSaved(new Date());
      }
    }, 2000);

    return () => {
      if (autosaveTimeoutRef.current) {
        clearTimeout(autosaveTimeoutRef.current);
      }
    };
  }, [documentContent, activeDocument, updateDocument]);

  const handleContentChange = (content: string) => {
    setDocumentContent(content);
  };

  const handleCursorChange = (position: number) => {
    if (activeDocument && user) {
      updateUserCursor(activeDocument.id, position, selectedText);
    }
  };

  const handleSelectionChange = (start: number, end: number) => {
    const selection = start !== end ? { start, end } : null;
    setSelectedText(selection);
    
    if (activeDocument && user) {
      updateUserCursor(activeDocument.id, start, selection);
    }
  };

  const formatLastSaved = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    if (diff < 60000) { // Less than 1 minute
      return 'Saved just now';
    } else if (diff < 3600000) { // Less than 1 hour
      const minutes = Math.floor(diff / 60000);
      return `Saved ${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    } else {
      return `Saved at ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    }
  };

  if (loading || !activeDocument) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading document...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header */}
      <DocumentHeader
        document={activeDocument}
        onToggleSidebar={() => setShowSidebar(!showSidebar)}
        onShowVersions={() => setShowVersionPanel(!showVersionPanel)}
        onShowComments={() => setShowComments(!showComments)}
        onBack={() => navigate('/dashboard')}
        lastSaved={lastSaved}
      />

      {/* Main Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        {showSidebar && (
          <DocumentSidebar
            document={activeDocument}
            activeUsers={activeUsers}
            onClose={() => setShowSidebar(false)}
          />
        )}

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col relative">
          {/* Toolbar */}
          <DocumentToolbar
            document={activeDocument}
            onBold={() => {}}
            onItalic={() => {}}
            onUnderline={() => {}}
            onHeading={(level) => {}}
            onList={() => {}}
            onLink={() => {}}
          />

          {/* Editor Container */}
          <div className="flex-1 relative overflow-hidden">
            <div className="absolute inset-0 flex">
              {/* Document Editor */}
              <div className="flex-1 relative">
                <DocumentEditor
                  ref={editorRef}
                  content={documentContent}
                  onChange={handleContentChange}
                  onCursorChange={handleCursorChange}
                  onSelectionChange={handleSelectionChange}
                  activeUsers={activeUsers}
                  currentUser={user}
                />
                
                {/* Collaborator Cursors */}
                <CollaboratorCursors
                  activeUsers={activeUsers.filter(u => u.id !== user?.id)}
                  editorRef={editorRef}
                />
              </div>

              {/* Version Panel */}
              {showVersionPanel && (
                <VersionPanel
                  document={activeDocument}
                  onClose={() => setShowVersionPanel(false)}
                />
              )}

              {/* Comments Panel */}
              {showComments && (
                <CommentPanel
                  document={activeDocument}
                  selectedText={selectedText}
                  onClose={() => setShowComments(false)}
                />
              )}
            </div>
          </div>

          {/* Status Bar */}
          <div className="border-t border-gray-200 px-6 py-2 bg-gray-50">
            <div className="flex items-center justify-between text-sm text-gray-600">
              <div className="flex items-center space-x-6">
                <span>{formatLastSaved(lastSaved)}</span>
                <span>{documentContent.length} characters</span>
                <span>{documentContent.split(/\s+/).filter(word => word.length > 0).length} words</span>
              </div>
              
              <div className="flex items-center space-x-4">
                <span>
                  {activeUsers.length} active user{activeUsers.length !== 1 ? 's' : ''}
                </span>
                <span>
                  Branch: {activeDocument.branches.find(b => b.id === activeDocument.currentBranch)?.name || 'main'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}