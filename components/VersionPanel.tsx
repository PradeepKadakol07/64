import React, { useState } from 'react';
import { 
  X, GitBranch, Clock, User, ArrowRight, 
  RotateCcw, GitMerge, Eye, Plus, Tag 
} from 'lucide-react';

interface Document {
  id: string;
  title: string;
  versions: Array<{
    id: string;
    branchId: string;
    content: string;
    message: string;
    createdAt: Date;
    createdBy: string;
    changes: Array<{
      type: 'added' | 'removed' | 'modified';
      content: string;
      position: number;
    }>;
  }>;
  branches: Array<{
    id: string;
    name: string;
    createdAt: Date;
    createdBy: string;
    isDefault: boolean;
  }>;
}

interface VersionPanelProps {
  document: Document;
  onClose: () => void;
}

export default function VersionPanel({ document, onClose }: VersionPanelProps) {
  const [selectedBranch, setSelectedBranch] = useState<string>('all');
  const [showCompareMode, setShowCompareMode] = useState(false);
  const [compareVersions, setCompareVersions] = useState<{ v1: string | null; v2: string | null }>({
    v1: null,
    v2: null
  });
  const [showCreateBranch, setShowCreateBranch] = useState(false);
  const [newBranchName, setNewBranchName] = useState('');

  const filteredVersions = selectedBranch === 'all' 
    ? document.versions 
    : document.versions.filter(v => v.branchId === selectedBranch);

  const sortedVersions = [...filteredVersions].sort((a, b) => 
    b.createdAt.getTime() - a.createdAt.getTime()
  );

  const formatDate = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    if (diff < 86400000) { // Less than 24 hours
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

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

  const handleVersionSelect = (versionId: string) => {
    if (showCompareMode) {
      if (!compareVersions.v1) {
        setCompareVersions({ ...compareVersions, v1: versionId });
      } else if (!compareVersions.v2) {
        setCompareVersions({ ...compareVersions, v2: versionId });
      } else {
        // Reset and select new version
        setCompareVersions({ v1: versionId, v2: null });
      }
    } else {
      // Single version view/rollback
    }
  };

  const getChangesSummary = (changes: any[]) => {
    const added = changes.filter(c => c.type === 'added').length;
    const removed = changes.filter(c => c.type === 'removed').length;
    const modified = changes.filter(c => c.type === 'modified').length;

    const parts = [];
    if (added > 0) parts.push(`+${added}`);
    if (removed > 0) parts.push(`-${removed}`);
    if (modified > 0) parts.push(`~${modified}`);
    
    return parts.join(' ') || 'No changes';
  };

  return (
    <div className="w-80 bg-white border-l border-gray-200 flex flex-col h-full slide-in-right">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900">Version History</h2>
        <button
          onClick={onClose}
          className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <X className="h-5 w-5 text-gray-500" />
        </button>
      </div>

      {/* Controls */}
      <div className="p-4 border-b border-gray-200 space-y-3">
        {/* Branch Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Branch</label>
          <select
            value={selectedBranch}
            onChange={(e) => setSelectedBranch(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
          >
            <option value="all">All Branches</option>
            {document.branches.map((branch) => (
              <option key={branch.id} value={branch.id}>
                {branch.name} {branch.isDefault ? '(default)' : ''}
              </option>
            ))}
          </select>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-2">
          <button
            onClick={() => setShowCompareMode(!showCompareMode)}
            className={`flex-1 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
              showCompareMode 
                ? 'bg-blue-100 text-blue-700 border border-blue-300' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Eye className="h-4 w-4 inline mr-1" />
            Compare
          </button>
          <button
            onClick={() => setShowCreateBranch(!showCreateBranch)}
            className="flex-1 px-3 py-2 text-sm font-medium bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <Plus className="h-4 w-4 inline mr-1" />
            Branch
          </button>
        </div>

        {/* Compare Mode Info */}
        {showCompareMode && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-sm text-blue-700 mb-2">Select two versions to compare:</p>
            <div className="space-y-1 text-sm">
              <div className={`flex items-center space-x-2 ${compareVersions.v1 ? 'text-blue-700' : 'text-gray-500'}`}>
                <span className="w-4 h-4 border-2 border-current rounded-full flex items-center justify-center">1</span>
                <span>{compareVersions.v1 ? `Version ${compareVersions.v1.slice(0, 8)}` : 'Select first version'}</span>
              </div>
              <div className={`flex items-center space-x-2 ${compareVersions.v2 ? 'text-blue-700' : 'text-gray-500'}`}>
                <span className="w-4 h-4 border-2 border-current rounded-full flex items-center justify-center">2</span>
                <span>{compareVersions.v2 ? `Version ${compareVersions.v2.slice(0, 8)}` : 'Select second version'}</span>
              </div>
            </div>
          </div>
        )}

        {/* Create Branch Form */}
        {showCreateBranch && (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
            <input
              type="text"
              placeholder="Branch name..."
              value={newBranchName}
              onChange={(e) => setNewBranchName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm mb-2"
            />
            <div className="flex space-x-2">
              <button
                onClick={() => {
                  // Handle create branch
                  setShowCreateBranch(false);
                  setNewBranchName('');
                }}
                className="flex-1 px-3 py-1 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
              >
                Create
              </button>
              <button
                onClick={() => {
                  setShowCreateBranch(false);
                  setNewBranchName('');
                }}
                className="px-3 py-1 bg-gray-200 text-gray-700 text-sm rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Version List */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 space-y-3">
          {sortedVersions.length === 0 ? (
            <div className="text-center py-8">
              <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No versions found</p>
            </div>
          ) : (
            sortedVersions.map((version, index) => {
              const isSelected = showCompareMode && 
                (compareVersions.v1 === version.id || compareVersions.v2 === version.id);
              
              return (
                <div
                  key={version.id}
                  onClick={() => handleVersionSelect(version.id)}
                  className={`border rounded-lg p-3 transition-all duration-200 cursor-pointer ${
                    isSelected 
                      ? 'border-blue-500 bg-blue-50' 
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <img
                      src={getUserAvatar(version.createdBy)}
                      alt={getUserName(version.createdBy)}
                      className="w-8 h-8 rounded-full"
                    />
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-1">
                        {index === 0 && (
                          <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full font-medium">
                            Current
                          </span>
                        )}
                        <span className="text-xs text-gray-500">
                          {formatDate(version.createdAt)}
                        </span>
                      </div>
                      
                      <p className="text-sm font-medium text-gray-900 mb-1">
                        {version.message}
                      </p>
                      
                      <div className="flex items-center space-x-3 text-xs text-gray-500">
                        <span className="flex items-center space-x-1">
                          <User className="h-3 w-3" />
                          <span>{getUserName(version.createdBy)}</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <GitBranch className="h-3 w-3" />
                          <span>
                            {document.branches.find(b => b.id === version.branchId)?.name || 'main'}
                          </span>
                        </span>
                      </div>
                      
                      <div className="mt-2 text-xs text-gray-600">
                        {getChangesSummary(version.changes)}
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          // Handle rollback
                        }}
                        className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-gray-700"
                        title="Rollback to this version"
                      >
                        <RotateCcw className="h-3 w-3" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          // Handle merge
                        }}
                        className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-gray-700"
                        title="Merge to current branch"
                      >
                        <GitMerge className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  {/* Compare selection indicator */}
                  {showCompareMode && isSelected && (
                    <div className="mt-2 flex items-center space-x-2 text-blue-600">
                      <div className="w-4 h-4 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                        {compareVersions.v1 === version.id ? '1' : '2'}
                      </div>
                      <span className="text-sm font-medium">Selected for comparison</span>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Compare Action */}
      {showCompareMode && compareVersions.v1 && compareVersions.v2 && (
        <div className="border-t border-gray-200 p-4">
          <button
            onClick={() => {
              // Handle comparison
              console.log('Comparing versions:', compareVersions);
            }}
            className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Eye className="h-4 w-4" />
            <span>Compare Selected Versions</span>
          </button>
        </div>
      )}
    </div>
  );
}