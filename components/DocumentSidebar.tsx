import React, { useState } from 'react';
import {
  X, Users, Clock, GitBranch, Settings, Plus,
  Eye, Edit, Crown, Shield, User, Circle
} from 'lucide-react';

interface Document {
  id: string;
  title: string;
  collaborators: string[];
  branches: Array<{
    id: string;
    name: string;
    createdAt: Date;
    createdBy: string;
    isDefault: boolean;
  }>;
}

interface ActiveUser {
  id: string;
  name: string;
  color: string;
  cursor: number;
  selection: { start: number; end: number } | null;
  lastSeen: Date;
}

interface DocumentSidebarProps {
  document: Document;
  activeUsers: ActiveUser[];
  onClose: () => void;
}

const DEMO_COLLABORATORS = [
  {
    id: '1',
    name: 'Alice Johnson',
    email: 'alice@example.com',
    avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop&crop=face',
    role: 'admin',
    isOnline: true,
    lastSeen: new Date()
  },
  {
    id: '2',
    name: 'Bob Smith',
    email: 'bob@example.com',
    avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop&crop=face',
    role: 'editor',
    isOnline: true,
    lastSeen: new Date(Date.now() - 5 * 60 * 1000) // 5 minutes ago
  },
  {
    id: '3',
    name: 'Carol Davis',
    email: 'carol@example.com',
    avatar: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop&crop=face',
    role: 'editor',
    isOnline: false,
    lastSeen: new Date(Date.now() - 2 * 60 * 60 * 1000) // 2 hours ago
  },
  {
    id: '4',
    name: 'David Wilson',
    email: 'david@example.com',
    avatar: 'https://images.pexels.com/photos/91227/pexels-photo-91227.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop&crop=face',
    role: 'viewer',
    isOnline: false,
    lastSeen: new Date(Date.now() - 24 * 60 * 60 * 1000) // 1 day ago
  }
];

export default function DocumentSidebar({ document, activeUsers, onClose }: DocumentSidebarProps) {
  const [activeTab, setActiveTab] = useState<'collaborators' | 'activity' | 'branches'>('collaborators');

  const formatLastSeen = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    if (diff < 60000) return 'Active now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return `${Math.floor(diff / 86400000)}d ago`;
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'admin':
        return <Crown className="h-4 w-4 text-yellow-500" />;
      case 'editor':
        return <Edit className="h-4 w-4 text-blue-500" />;
      case 'viewer':
        return <Eye className="h-4 w-4 text-gray-500" />;
      default:
        return <User className="h-4 w-4 text-gray-500" />;
    }
  };

  const getActiveUser = (userId: string) => {
    return activeUsers.find(u => u.id === userId);
  };

  return (
    <div className="w-80 bg-white border-l border-gray-200 flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900">Document Info</h2>
        <button
          onClick={onClose}
          className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <X className="h-5 w-5 text-gray-500" />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        {[
          { id: 'collaborators', label: 'People', icon: Users },
          { id: 'activity', label: 'Activity', icon: Clock },
          { id: 'branches', label: 'Branches', icon: GitBranch },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id as any)}
            className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 text-sm font-medium transition-colors ${
              activeTab === id
                ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            <Icon className="h-4 w-4" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'collaborators' && (
          <div className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-gray-900">Collaborators ({DEMO_COLLABORATORS.length})</h3>
              <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                <Plus className="h-4 w-4 inline mr-1" />
                Invite
              </button>
            </div>

            <div className="space-y-3">
              {DEMO_COLLABORATORS.map((collaborator) => {
                const activeUser = getActiveUser(collaborator.id);
                return (
                  <div key={collaborator.id} className="flex items-center space-x-3">
                    <div className="relative">
                      <img
                        src={collaborator.avatar}
                        alt={collaborator.name}
                        className="w-10 h-10 rounded-full"
                      />
                      {collaborator.isOnline ? (
                        <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-white"></div>
                      ) : (
                        <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-gray-400 rounded-full border-2 border-white"></div>
                      )}
                      {activeUser && (
                        <div 
                          className="absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-white"
                          style={{ backgroundColor: activeUser.color }}
                        ></div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {collaborator.name}
                        </p>
                        {getRoleIcon(collaborator.role)}
                      </div>
                      <p className="text-xs text-gray-500 truncate">
                        {collaborator.email} • {formatLastSeen(collaborator.lastSeen)}
                      </p>
                      {activeUser && activeUser.selection && (
                        <p className="text-xs text-blue-600">
                          Selecting text
                        </p>
                      )}
                    </div>

                    <button className="p-1 hover:bg-gray-100 rounded">
                      <MoreVertical className="h-4 w-4 text-gray-400" />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Permissions Section */}
            <div className="mt-6 pt-4 border-t border-gray-200">
              <h4 className="text-sm font-medium text-gray-900 mb-3">Document Access</h4>
              <div className="space-y-2">
                <div className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <Shield className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-700">Private document</span>
                  </div>
                  <button className="text-blue-600 text-sm font-medium">Change</button>
                </div>
                <p className="text-xs text-gray-500 px-2">
                  Only invited collaborators can access this document
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'activity' && (
          <div className="p-4">
            <h3 className="text-sm font-medium text-gray-900 mb-4">Recent Activity</h3>
            <div className="space-y-4">
              {[
                {
                  id: 1,
                  user: 'Alice Johnson',
                  action: 'edited the document',
                  time: '2 minutes ago',
                  avatar: DEMO_COLLABORATORS[0].avatar
                },
                {
                  id: 2,
                  user: 'Bob Smith',
                  action: 'added a comment',
                  time: '15 minutes ago',
                  avatar: DEMO_COLLABORATORS[1].avatar
                },
                {
                  id: 3,
                  user: 'Carol Davis',
                  action: 'created a new branch',
                  time: '1 hour ago',
                  avatar: DEMO_COLLABORATORS[2].avatar
                },
                {
                  id: 4,
                  user: 'Alice Johnson',
                  action: 'merged changes from feature branch',
                  time: '3 hours ago',
                  avatar: DEMO_COLLABORATORS[0].avatar
                },
              ].map((activity) => (
                <div key={activity.id} className="flex items-start space-x-3">
                  <img
                    src={activity.avatar}
                    alt={activity.user}
                    className="w-8 h-8 rounded-full"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900">
                      <span className="font-medium">{activity.user}</span>
                      {' '}{activity.action}
                    </p>
                    <p className="text-xs text-gray-500">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'branches' && (
          <div className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-gray-900">Branches ({document.branches.length})</h3>
              <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                <Plus className="h-4 w-4 inline mr-1" />
                New Branch
              </button>
            </div>

            <div className="space-y-3">
              {document.branches.map((branch) => (
                <div key={branch.id} className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <GitBranch className="h-4 w-4 text-gray-500" />
                      <span className="font-medium text-gray-900">{branch.name}</span>
                      {branch.isDefault && (
                        <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full">
                          default
                        </span>
                      )}
                    </div>
                    <button className="p-1 hover:bg-gray-200 rounded">
                      <MoreVertical className="h-3 w-3 text-gray-400" />
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Created {formatLastSeen(branch.createdAt)} by {branch.createdBy === '1' ? 'Alice Johnson' : 'Bob Smith'}
                  </p>
                </div>
              ))}
            </div>

            {/* Branch Actions */}
            <div className="mt-6 pt-4 border-t border-gray-200">
              <h4 className="text-sm font-medium text-gray-900 mb-3">Actions</h4>
              <div className="space-y-2">
                <button className="w-full text-left p-2 hover:bg-gray-50 rounded-lg text-sm text-gray-700">
                  Merge branch
                </button>
                <button className="w-full text-left p-2 hover:bg-gray-50 rounded-lg text-sm text-gray-700">
                  Compare branches
                </button>
                <button className="w-full text-left p-2 hover:bg-gray-50 rounded-lg text-sm text-red-600">
                  Delete branch
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}