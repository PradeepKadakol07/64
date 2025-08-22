import React, { useState } from 'react';
import { 
  X, MessageSquare, Send, MoreVertical, 
  Reply, Edit, Trash2, Check, Pin, User 
} from 'lucide-react';

interface Document {
  id: string;
  title: string;
}

interface Comment {
  id: string;
  content: string;
  createdAt: Date;
  createdBy: string;
  replies: Comment[];
  isResolved: boolean;
  isPinned: boolean;
  selectedText?: string;
  position?: number;
}

interface CommentPanelProps {
  document: Document;
  selectedText: { start: number; end: number } | null;
  onClose: () => void;
}

const DEMO_COMMENTS: Comment[] = [
  {
    id: '1',
    content: 'This section needs more detailed explanation of the technical architecture. Can we add more specifics about the database design?',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    createdBy: '2', // Bob Smith
    replies: [
      {
        id: '1-1',
        content: 'Good point! I\'ll add a database schema diagram and explain our choice of PostgreSQL with the document structure.',
        createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
        createdBy: '1', // Alice Johnson
        replies: [],
        isResolved: false,
        isPinned: false
      }
    ],
    isResolved: false,
    isPinned: true,
    selectedText: 'Technical Architecture'
  },
  {
    id: '2',
    content: 'The timeline looks ambitious. Should we consider extending Phase 1 to ensure we have solid foundations?',
    createdAt: new Date(Date.now() - 45 * 60 * 1000), // 45 minutes ago
    createdBy: '3', // Carol Davis
    replies: [],
    isResolved: false,
    isPinned: false,
    selectedText: 'Phase 1 (Month 1-2)'
  },
  {
    id: '3',
    content: 'Great work on the problem statement! This clearly articulates the pain points we\'re trying to solve.',
    createdAt: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
    createdBy: '4', // David Wilson
    replies: [],
    isResolved: true,
    isPinned: false,
    selectedText: 'Problem Statement'
  }
];

export default function CommentPanel({ document, selectedText, onClose }: CommentPanelProps) {
  const [comments, setComments] = useState<Comment[]>(DEMO_COMMENTS);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [filter, setFilter] = useState<'all' | 'unresolved' | 'resolved'>('all');

  const getUserName = (userId: string) => {
    const userMap: Record<string, string> = {
      '1': 'Alice Johnson',
      '2': 'Bob Smith',
      '3': 'Carol Davis',
      '4': 'David Wilson'
    };
    return userMap[userId] || 'Unknown User';
  };

  const getUserAvatar = (userId: string) => {
    const avatarMap: Record<string, string> = {
      '1': 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop&crop=face',
      '2': 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop&crop=face',
      '3': 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop&crop=face',
      '4': 'https://images.pexels.com/photos/91227/pexels-photo-91227.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop&crop=face'
    };
    return avatarMap[userId] || '';
  };

  const formatDate = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    if (diff < 60000) return 'just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  const filteredComments = comments.filter(comment => {
    switch (filter) {
      case 'unresolved':
        return !comment.isResolved;
      case 'resolved':
        return comment.isResolved;
      default:
        return true;
    }
  });

  const handleAddComment = () => {
    if (!newComment.trim()) return;

    const comment: Comment = {
      id: Date.now().toString(),
      content: newComment,
      createdAt: new Date(),
      createdBy: '1', // Current user
      replies: [],
      isResolved: false,
      isPinned: false,
      selectedText: selectedText ? `Selected text (${selectedText.end - selectedText.start} chars)` : undefined
    };

    setComments(prev => [comment, ...prev]);
    setNewComment('');
  };

  const handleAddReply = (commentId: string) => {
    if (!replyText.trim()) return;

    const reply: Comment = {
      id: `${commentId}-${Date.now()}`,
      content: replyText,
      createdAt: new Date(),
      createdBy: '1', // Current user
      replies: [],
      isResolved: false,
      isPinned: false
    };

    setComments(prev => prev.map(comment => 
      comment.id === commentId 
        ? { ...comment, replies: [...comment.replies, reply] }
        : comment
    ));

    setReplyText('');
    setReplyingTo(null);
  };

  const handleResolveComment = (commentId: string) => {
    setComments(prev => prev.map(comment =>
      comment.id === commentId
        ? { ...comment, isResolved: !comment.isResolved }
        : comment
    ));
  };

  const handlePinComment = (commentId: string) => {
    setComments(prev => prev.map(comment =>
      comment.id === commentId
        ? { ...comment, isPinned: !comment.isPinned }
        : comment
    ));
  };

  const sortedComments = [...filteredComments].sort((a, b) => {
    // Pinned comments first
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    // Then by date (newest first)
    return b.createdAt.getTime() - a.createdAt.getTime();
  });

  return (
    <div className="w-80 bg-white border-l border-gray-200 flex flex-col h-full slide-in-right">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className="flex items-center space-x-2">
          <MessageSquare className="h-5 w-5 text-gray-600" />
          <h2 className="text-lg font-semibold text-gray-900">Comments</h2>
          <span className="bg-gray-100 text-gray-600 px-2 py-1 text-xs rounded-full">
            {comments.length}
          </span>
        </div>
        <button
          onClick={onClose}
          className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <X className="h-5 w-5 text-gray-500" />
        </button>
      </div>

      {/* Filter Controls */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
          {[
            { key: 'all', label: 'All' },
            { key: 'unresolved', label: 'Open' },
            { key: 'resolved', label: 'Resolved' }
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key as any)}
              className={`flex-1 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                filter === key
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* New Comment */}
      <div className="p-4 border-b border-gray-200">
        {selectedText && (
          <div className="mb-3 p-2 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="text-xs text-blue-600 font-medium mb-1">Commenting on selected text:</div>
            <div className="text-sm text-blue-800">
              "{selectedText.end - selectedText.start} characters selected"
            </div>
          </div>
        )}
        
        <div className="flex space-x-3">
          <img
            src={getUserAvatar('1')}
            alt="Current user"
            className="w-8 h-8 rounded-full"
          />
          <div className="flex-1">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add a comment..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm resize-none"
              rows={3}
            />
            <div className="flex justify-end mt-2">
              <button
                onClick={handleAddComment}
                disabled={!newComment.trim()}
                className="flex items-center space-x-1 px-3 py-1.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 focus:ring-4 focus:ring-blue-500 focus:ring-opacity-30 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="h-3 w-3" />
                <span>Comment</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Comments List */}
      <div className="flex-1 overflow-y-auto">
        {sortedComments.length === 0 ? (
          <div className="text-center py-8">
            <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 text-sm">
              {filter === 'all' ? 'No comments yet' : `No ${filter} comments`}
            </p>
            <p className="text-gray-400 text-xs mt-1">
              Select text and add a comment to start the conversation
            </p>
          </div>
        ) : (
          <div className="p-4 space-y-4">
            {sortedComments.map((comment) => (
              <div key={comment.id} className={`border rounded-lg p-3 ${
                comment.isResolved ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200'
              }`}>
                {/* Comment Header */}
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <img
                      src={getUserAvatar(comment.createdBy)}
                      alt={getUserName(comment.createdBy)}
                      className="w-6 h-6 rounded-full"
                    />
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium text-gray-900">
                          {getUserName(comment.createdBy)}
                        </span>
                        {comment.isPinned && (
                          <Pin className="h-3 w-3 text-blue-600" />
                        )}
                        {comment.isResolved && (
                          <Check className="h-3 w-3 text-green-600" />
                        )}
                      </div>
                      <span className="text-xs text-gray-500">
                        {formatDate(comment.createdAt)}
                      </span>
                    </div>
                  </div>
                  
                  {/* Comment Actions */}
                  <div className="relative group">
                    <button className="p-1 hover:bg-gray-100 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                      <MoreVertical className="h-3 w-3 text-gray-400" />
                    </button>
                    
                    <div className="absolute right-0 top-6 w-32 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-20 hidden group-hover:block">
                      <button
                        onClick={() => handleResolveComment(comment.id)}
                        className="w-full text-left px-3 py-1 text-sm hover:bg-gray-50 flex items-center space-x-2"
                      >
                        <Check className="h-3 w-3" />
                        <span>{comment.isResolved ? 'Unresolve' : 'Resolve'}</span>
                      </button>
                      <button
                        onClick={() => handlePinComment(comment.id)}
                        className="w-full text-left px-3 py-1 text-sm hover:bg-gray-50 flex items-center space-x-2"
                      >
                        <Pin className="h-3 w-3" />
                        <span>{comment.isPinned ? 'Unpin' : 'Pin'}</span>
                      </button>
                      <button className="w-full text-left px-3 py-1 text-sm hover:bg-gray-50 flex items-center space-x-2 text-red-600">
                        <Trash2 className="h-3 w-3" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Selected Text Context */}
                {comment.selectedText && (
                  <div className="mb-2 p-2 bg-gray-100 rounded text-xs text-gray-600">
                    <span className="font-medium">"{comment.selectedText}"</span>
                  </div>
                )}

                {/* Comment Content */}
                <p className="text-sm text-gray-900 mb-3 leading-relaxed">
                  {comment.content}
                </p>

                {/* Comment Actions */}
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
                    className="flex items-center space-x-1 text-xs text-gray-500 hover:text-gray-700 transition-colors"
                  >
                    <Reply className="h-3 w-3" />
                    <span>Reply</span>
                  </button>
                  
                  {comment.replies.length > 0 && (
                    <span className="text-xs text-gray-500">
                      {comment.replies.length} {comment.replies.length === 1 ? 'reply' : 'replies'}
                    </span>
                  )}
                </div>

                {/* Reply Form */}
                {replyingTo === comment.id && (
                  <div className="mt-3 flex space-x-2">
                    <img
                      src={getUserAvatar('1')}
                      alt="Current user"
                      className="w-6 h-6 rounded-full"
                    />
                    <div className="flex-1">
                      <textarea
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Write a reply..."
                        className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm resize-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        rows={2}
                      />
                      <div className="flex justify-end space-x-2 mt-1">
                        <button
                          onClick={() => {
                            setReplyingTo(null);
                            setReplyText('');
                          }}
                          className="px-2 py-1 text-xs text-gray-500 hover:text-gray-700 transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => handleAddReply(comment.id)}
                          disabled={!replyText.trim()}
                          className="px-2 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Reply
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Replies */}
                {comment.replies.length > 0 && (
                  <div className="mt-3 space-y-2 border-l-2 border-gray-200 pl-3">
                    {comment.replies.map((reply) => (
                      <div key={reply.id} className="bg-gray-50 rounded-lg p-2">
                        <div className="flex items-center space-x-2 mb-1">
                          <img
                            src={getUserAvatar(reply.createdBy)}
                            alt={getUserName(reply.createdBy)}
                            className="w-5 h-5 rounded-full"
                          />
                          <span className="text-xs font-medium text-gray-900">
                            {getUserName(reply.createdBy)}
                          </span>
                          <span className="text-xs text-gray-500">
                            {formatDate(reply.createdAt)}
                          </span>
                        </div>
                        <p className="text-xs text-gray-800 leading-relaxed">
                          {reply.content}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}