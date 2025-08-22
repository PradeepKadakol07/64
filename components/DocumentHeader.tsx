import React, { useState } from 'react';
import { 
  ArrowLeft, Share2, Users, GitBranch, History, 
  MessageSquare, MoreVertical, Download, Settings,
  Save, Eye, Edit3
} from 'lucide-react';

interface Document {
  id: string;
  title: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  collaborators: string[];
  currentBranch: string;
  branches: Array<{
    id: string;
    name: string;
    createdAt: Date;
    createdBy: string;
    isDefault: boolean;
    lastCommit: string;
  }>;
  isPublic: boolean;
}

interface DocumentHeaderProps {
  document: Document;
  onToggleSidebar: () => void;
  onShowVersions: () => void;
  onShowComments: () => void;
  onBack: () => void;
  lastSaved: Date;
}

export default function DocumentHeader({
  document,
  onToggleSidebar,
  onShowVersions,
  onShowComments,
  onBack,
  lastSaved
}: DocumentHeaderProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(document.title);
  const [showBranchDropdown, setShowBranchDropdown] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  const handleTitleSave = () => {
    setIsEditing(false);
    // Here you would update the document title
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    if (diff < 60000) {
      return 'just now';
    } else if (diff < 3600000) {
      const minutes = Math.floor(diff / 60000);
      return `${minutes}m ago`;
    } else if (diff < 86400000) {
      const hours = Math.floor(diff / 3600000);
      return `${hours}h ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-3">
      <div className="flex items-center justify-between">
        {/* Left Section */}
        <div className="flex items-center space-x-4">
          <button
            onClick={onBack}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            title="Back to Dashboard"
          >
            <ArrowLeft className="h-5 w-5 text-gray-600" />
          </button>

          <div className="flex items-center space-x-3">
            {isEditing ? (
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="text-xl font-semibold text-gray-900 bg-transparent border-b-2 border-blue-500 focus:outline-none focus:border-blue-600 px-1"
                  onBlur={handleTitleSave}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleTitleSave();
                    } else if (e.key === 'Escape') {
                      setTitle(document.title);
                      setIsEditing(false);
                    }
                  }}
                  autoFocus
                />
                <button
                  onClick={handleTitleSave}
                  className="p-1 hover:bg-gray-100 rounded text-green-600"
                >
                  <Save className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center space-x-2 hover:bg-gray-100 rounded-lg px-2 py-1 transition-colors group"
              >
                <h1 className="text-xl font-semibold text-gray-900">{document.title}</h1>
                <Edit3 className="h-4 w-4 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            )}

            {/* Branch Selector */}
            <div className="relative">
              <button
                onClick={() => setShowBranchDropdown(!showBranchDropdown)}
                className="flex items-center space-x-1 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors text-sm"
              >
                <GitBranch className="h-4 w-4 text-gray-600" />
                <span className="text-gray-700">
                  {document.branches.find(b => b.id === document.currentBranch)?.name || 'main'}
                </span>
              </button>

              {showBranchDropdown && (
                <div className="absolute top-full left-0 mt-1 w-64 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-20">
                  <div className="px-3 py-2 text-xs font-medium text-gray-500 uppercase tracking-wide border-b border-gray-100">
                    Switch Branch
                  </div>
                  {document.branches.map((branch) => (
                    <button
                      key={branch.id}
                      className={`w-full text-left px-3 py-2 hover:bg-gray-50 transition-colors ${
                        branch.id === document.currentBranch ? 'bg-blue-50 text-blue-700' : 'text-gray-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <GitBranch className="h-4 w-4" />
                          <span className="font-medium">{branch.name}</span>
                          {branch.isDefault && (
                            <span className="px-1.5 py-0.5 bg-green-100 text-green-700 text-xs rounded-full">
                              default
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-gray-500">
                          {formatTime(branch.createdAt)}
                        </span>
                      </div>
                    </button>
                  ))}
                  <div className="border-t border-gray-100 mt-2 pt-2">
                    <button className="w-full text-left px-3 py-2 hover:bg-gray-50 transition-colors text-blue-600 font-medium">
                      + Create New Branch
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Center Section - Save Status */}
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          <span>Saved {formatTime(lastSaved)}</span>
        </div>

        {/* Right Section */}
        <div className="flex items-center space-x-2">
          <button
            onClick={onToggleSidebar}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            title="Toggle Sidebar"
          >
            <Users className="h-5 w-5 text-gray-600" />
          </button>

          <button
            onClick={onShowVersions}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            title="Version History"
          >
            <History className="h-5 w-5 text-gray-600" />
          </button>

          <button
            onClick={onShowComments}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            title="Comments"
          >
            <MessageSquare className="h-5 w-5 text-gray-600" />
          </button>

          <button
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            title="Share Document"
          >
            <Share2 className="h-4 w-4" />
            <span>Share</span>
          </button>

          {/* More Options */}
          <div className="relative">
            <button
              onClick={() => setShowMoreMenu(!showMoreMenu)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title="More Options"
            >
              <MoreVertical className="h-5 w-5 text-gray-600" />
            </button>

            {showMoreMenu && (
              <div className="absolute top-full right-0 mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-20">
                <button className="w-full text-left px-4 py-2 hover:bg-gray-50 transition-colors text-gray-700 flex items-center space-x-2">
                  <Download className="h-4 w-4" />
                  <span>Export</span>
                </button>
                <button className="w-full text-left px-4 py-2 hover:bg-gray-50 transition-colors text-gray-700 flex items-center space-x-2">
                  <Eye className="h-4 w-4" />
                  <span>Preview</span>
                </button>
                <button className="w-full text-left px-4 py-2 hover:bg-gray-50 transition-colors text-gray-700 flex items-center space-x-2">
                  <Settings className="h-4 w-4" />
                  <span>Settings</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}