import React, { forwardRef, useCallback, useEffect, useState } from 'react';

interface User {
  id: string;
  name: string;
  color: string;
}

interface ActiveUser {
  id: string;
  name: string;
  color: string;
  cursor: number;
  selection: { start: number; end: number } | null;
  lastSeen: Date;
}

interface DocumentEditorProps {
  content: string;
  onChange: (content: string) => void;
  onCursorChange: (position: number) => void;
  onSelectionChange: (start: number, end: number) => void;
  activeUsers: ActiveUser[];
  currentUser: User | null;
}

const DocumentEditor = forwardRef<HTMLTextAreaElement, DocumentEditorProps>(({
  content,
  onChange,
  onCursorChange,
  onSelectionChange,
  activeUsers,
  currentUser
}, ref) => {
  const [isComposing, setIsComposing] = useState(false);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (!isComposing) {
      onChange(e.target.value);
    }
  }, [onChange, isComposing]);

  const handleSelectionChange = useCallback(() => {
    if (ref && typeof ref !== 'function' && ref.current) {
      const textarea = ref.current;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      
      onCursorChange(start);
      onSelectionChange(start, end);
    }
  }, [ref, onCursorChange, onSelectionChange]);

  const handleCompositionStart = () => {
    setIsComposing(true);
  };

  const handleCompositionEnd = (e: React.CompositionEvent<HTMLTextAreaElement>) => {
    setIsComposing(false);
    onChange(e.currentTarget.value);
  };

  // Handle keyboard shortcuts
  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const isCmd = e.metaKey || e.ctrlKey;
    
    if (isCmd) {
      switch (e.key.toLowerCase()) {
        case 'b':
          e.preventDefault();
          // Handle bold formatting
          console.log('Bold formatting');
          break;
        case 'i':
          e.preventDefault();
          // Handle italic formatting
          console.log('Italic formatting');
          break;
        case 'u':
          e.preventDefault();
          // Handle underline formatting
          console.log('Underline formatting');
          break;
        case 's':
          e.preventDefault();
          // Handle save
          console.log('Document saved');
          break;
        case 'z':
          if (e.shiftKey) {
            e.preventDefault();
            // Handle redo
            console.log('Redo');
          } else {
            e.preventDefault();
            // Handle undo
            console.log('Undo');
          }
          break;
      }
    }

    // Handle tab indentation
    if (e.key === 'Tab') {
      e.preventDefault();
      const textarea = e.currentTarget;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      
      if (e.shiftKey) {
        // Remove indentation
        const lines = content.substring(0, start).split('\n');
        const currentLineStart = start - lines[lines.length - 1].length;
        const currentLine = content.substring(currentLineStart, end);
        
        if (currentLine.startsWith('  ')) {
          const newContent = content.substring(0, currentLineStart) + 
                           currentLine.substring(2) + 
                           content.substring(end);
          onChange(newContent);
          
          setTimeout(() => {
            textarea.selectionStart = start - 2;
            textarea.selectionEnd = end - 2;
          }, 0);
        }
      } else {
        // Add indentation
        const newContent = content.substring(0, start) + '  ' + content.substring(end);
        onChange(newContent);
        
        setTimeout(() => {
          textarea.selectionStart = start + 2;
          textarea.selectionEnd = start + 2;
        }, 0);
      }
    }
  }, [content, onChange]);

  useEffect(() => {
    if (ref && typeof ref !== 'function' && ref.current) {
      const textarea = ref.current;
      textarea.addEventListener('selectionchange', handleSelectionChange);
      
      return () => {
        textarea.removeEventListener('selectionchange', handleSelectionChange);
      };
    }
  }, [handleSelectionChange, ref]);

  return (
    <div className="relative h-full">
      <textarea
        ref={ref}
        value={content}
        onChange={handleChange}
        onSelect={handleSelectionChange}
        onKeyDown={handleKeyDown}
        onCompositionStart={handleCompositionStart}
        onCompositionEnd={handleCompositionEnd}
        placeholder="Start writing your document here..."
        className="w-full h-full resize-none border-0 focus:outline-none focus:ring-0 p-6 text-gray-900 bg-white editor-content font-[16px] leading-relaxed"
        style={{
          fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          lineHeight: '1.6',
        }}
        spellCheck={true}
        autoComplete="off"
        autoCorrect="on"
        autoCapitalize="sentences"
      />

      {/* Collaborative indicators overlay */}
      <div className="absolute inset-0 pointer-events-none">
        {activeUsers
          .filter(user => user.id !== currentUser?.id)
          .map(user => (
            <React.Fragment key={user.id}>
              {/* User selection highlight */}
              {user.selection && user.selection.start !== user.selection.end && (
                <div
                  className="user-selection absolute"
                  style={{
                    backgroundColor: user.color,
                    // Position calculation would need more sophisticated text measurement
                    // This is a simplified version
                  }}
                />
              )}
              
              {/* User presence indicator */}
              <div
                className="absolute top-6 right-6 flex items-center space-x-2 bg-white border border-gray-200 rounded-lg px-3 py-2 shadow-sm"
                style={{ transform: `translateY(${activeUsers.indexOf(user) * 40}px)` }}
              >
                <div
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: user.color }}
                />
                <span className="text-sm text-gray-700 font-medium">{user.name}</span>
                <span className="text-xs text-gray-500">editing</span>
              </div>
            </React.Fragment>
          ))
        }
      </div>

      {/* Writing stats overlay */}
      <div className="absolute bottom-6 left-6 bg-white bg-opacity-90 backdrop-blur-sm border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-600">
        <div className="flex items-center space-x-4">
          <span>{content.length} characters</span>
          <span>{content.split(/\s+/).filter(word => word.length > 0).length} words</span>
          <span>{content.split('\n').length} lines</span>
        </div>
      </div>
    </div>
  );
});

DocumentEditor.displayName = 'DocumentEditor';

export default DocumentEditor;