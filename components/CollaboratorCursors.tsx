import React, { useEffect, useState } from 'react';

interface ActiveUser {
  id: string;
  name: string;
  color: string;
  cursor: number;
  selection: { start: number; end: number } | null;
  lastSeen: Date;
}

interface CollaboratorCursorsProps {
  activeUsers: ActiveUser[];
  editorRef: React.RefObject<HTMLTextAreaElement>;
}

interface CursorPosition {
  x: number;
  y: number;
}

export default function CollaboratorCursors({ activeUsers, editorRef }: CollaboratorCursorsProps) {
  const [cursorPositions, setCursorPositions] = useState<Map<string, CursorPosition>>(new Map());

  // Calculate cursor position from text position
  const calculateCursorPosition = (textPosition: number): CursorPosition => {
    if (!editorRef.current) return { x: 0, y: 0 };

    const textarea = editorRef.current;
    const content = textarea.value;
    const lineHeight = 24; // Approximate line height in pixels
    const charWidth = 8; // Approximate character width in pixels

    // Count lines before cursor position
    const textBeforeCursor = content.substring(0, textPosition);
    const lines = textBeforeCursor.split('\n');
    const lineNumber = lines.length - 1;
    const columnNumber = lines[lines.length - 1].length;

    // Calculate approximate pixel position
    const rect = textarea.getBoundingClientRect();
    const x = rect.left + 24 + (columnNumber * charWidth); // 24px is padding
    const y = rect.top + 24 + (lineNumber * lineHeight); // 24px is padding

    return { x, y };
  };

  useEffect(() => {
    const updateCursorPositions = () => {
      const newPositions = new Map<string, CursorPosition>();
      
      activeUsers.forEach(user => {
        const position = calculateCursorPosition(user.cursor);
        newPositions.set(user.id, position);
      });

      setCursorPositions(newPositions);
    };

    updateCursorPositions();

    // Update positions when editor content or size changes
    const handleResize = () => updateCursorPositions();
    const handleScroll = () => updateCursorPositions();

    window.addEventListener('resize', handleResize);
    if (editorRef.current) {
      editorRef.current.addEventListener('scroll', handleScroll);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      if (editorRef.current) {
        editorRef.current.removeEventListener('scroll', handleScroll);
      }
    };
  }, [activeUsers, editorRef]);

  // Filter out stale cursors (users who haven't been active recently)
  const activeCursors = activeUsers.filter(user => {
    const timeSinceLastSeen = Date.now() - user.lastSeen.getTime();
    return timeSinceLastSeen < 30000; // 30 seconds
  });

  return (
    <>
      {activeCursors.map(user => {
        const position = cursorPositions.get(user.id);
        if (!position) return null;

        return (
          <div key={user.id} className="fixed pointer-events-none z-50">
            {/* Cursor line */}
            <div
              className="user-cursor animate-pulse"
              style={{
                left: position.x,
                top: position.y,
                backgroundColor: user.color,
              }}
              data-user={user.name}
            />

            {/* Selection highlight */}
            {user.selection && user.selection.start !== user.selection.end && (
              <div
                className="user-selection"
                style={{
                  left: position.x,
                  top: position.y,
                  backgroundColor: user.color,
                  opacity: 0.2,
                  // This would need more sophisticated calculation for multi-line selections
                  width: Math.abs(user.selection.end - user.selection.start) * 8,
                  height: 20,
                }}
              />
            )}

            {/* User name tooltip */}
            <div
              className="absolute -top-8 left-0 bg-gray-900 text-white text-xs px-2 py-1 rounded shadow-lg whitespace-nowrap opacity-0 hover:opacity-100 transition-opacity duration-200"
              style={{
                left: position.x,
                top: position.y - 32,
                backgroundColor: user.color,
              }}
            >
              {user.name}
              <div className="absolute top-full left-2 w-0 h-0 border-l-2 border-r-2 border-t-2 border-transparent border-t-current" 
                   style={{ borderTopColor: user.color }} />
            </div>
          </div>
        );
      })}

      {/* Active users floating panel */}
      {activeCursors.length > 0 && (
        <div className="fixed top-20 right-6 bg-white border border-gray-200 rounded-lg shadow-lg p-3 z-40 max-w-xs">
          <div className="text-sm font-medium text-gray-900 mb-2">
            Active Now ({activeCursors.length})
          </div>
          <div className="space-y-2">
            {activeCursors.map(user => (
              <div key={user.id} className="flex items-center space-x-2">
                <div
                  className="w-3 h-3 rounded-full animate-pulse"
                  style={{ backgroundColor: user.color }}
                />
                <span className="text-sm text-gray-700">{user.name}</span>
                <span className="text-xs text-gray-500">
                  {user.selection ? 'selecting' : 'writing'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}