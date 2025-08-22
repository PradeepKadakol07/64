import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from './AuthContext';

interface Document {
  id: string;
  title: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  collaborators: string[];
  currentBranch: string;
  branches: Branch[];
  versions: Version[];
  isPublic: boolean;
}

interface Branch {
  id: string;
  name: string;
  createdAt: Date;
  createdBy: string;
  isDefault: boolean;
  lastCommit: string;
}

interface Version {
  id: string;
  branchId: string;
  content: string;
  message: string;
  createdAt: Date;
  createdBy: string;
  changes: Change[];
}

interface Change {
  type: 'added' | 'removed' | 'modified';
  content: string;
  position: number;
}

interface ActiveUser {
  id: string;
  name: string;
  color: string;
  cursor: number;
  selection: { start: number; end: number } | null;
  lastSeen: Date;
}

interface DocumentContextType {
  documents: Document[];
  activeDocument: Document | null;
  activeUsers: ActiveUser[];
  loading: boolean;
  createDocument: (title: string) => Promise<string>;
  openDocument: (id: string) => Promise<void>;
  updateDocument: (id: string, content: string) => Promise<void>;
  createBranch: (documentId: string, branchName: string, fromBranch?: string) => Promise<void>;
  switchBranch: (documentId: string, branchId: string) => Promise<void>;
  commitChanges: (documentId: string, message: string) => Promise<void>;
  mergeBranch: (documentId: string, sourceBranchId: string, targetBranchId: string) => Promise<void>;
  rollbackToVersion: (documentId: string, versionId: string) => Promise<void>;
  addCollaborator: (documentId: string, userId: string) => Promise<void>;
  removeCollaborator: (documentId: string, userId: string) => Promise<void>;
  updateUserCursor: (documentId: string, cursor: number, selection?: { start: number; end: number } | null) => void;
  getDocumentHistory: (documentId: string) => Version[];
  compareVersions: (documentId: string, version1Id: string, version2Id: string) => Change[];
}

const DocumentContext = createContext<DocumentContextType | undefined>(undefined);

const SAMPLE_DOCUMENTS: Document[] = [
  {
    id: '1',
    title: 'Project Proposal - Q1 2025',
    content: `# Project Proposal: Revolutionary Collaborative Platform

## Executive Summary

We are proposing the development of a revolutionary collaborative document platform that will transform how teams work together on important documents. This platform addresses the critical pain points of traditional document collaboration and introduces cutting-edge features for modern teams.

## Problem Statement

Traditional document collaboration suffers from several critical issues:
- Version conflicts when multiple people edit simultaneously
- Loss of change history and inability to track who made what changes  
- Difficulty in managing different versions and branches of documents
- Lack of real-time collaboration features
- Poor workflow management for team-based document creation

## Proposed Solution

Our platform provides:

### Real-Time Collaboration
- Live editing with multiple users working simultaneously
- Real-time cursor tracking and user presence indicators
- Conflict-free editing using operational transformation
- Instant synchronization across all connected clients

### Advanced Version Control
- Git-like branching and merging capabilities
- Complete change history with detailed diff comparisons
- Ability to rollback to any previous version
- Branch management for different document variations

### Workflow Management
- User roles and permissions (admin, editor, viewer)
- Comment and review system
- Task assignment and tracking
- Integration with project management tools

## Technical Architecture

The platform is built using modern web technologies:
- React-based frontend with TypeScript
- Real-time WebSocket connections for collaboration
- Sophisticated conflict resolution algorithms
- Responsive design for all device types

## Expected Outcomes

This platform will revolutionize document collaboration by:
- Reducing time spent on document management by 60%
- Eliminating version conflicts and data loss
- Improving team productivity and collaboration
- Providing enterprise-grade security and reliability

## Timeline and Milestones

- **Phase 1 (Month 1-2)**: Core collaboration features
- **Phase 2 (Month 3-4)**: Version control system
- **Phase 3 (Month 5-6)**: Workflow and team management
- **Phase 4 (Month 7-8)**: Enterprise features and scaling

## Conclusion

This collaborative platform represents the future of document management, combining the best aspects of real-time collaboration with sophisticated version control. We believe this solution will set new standards in the industry and provide significant value to teams of all sizes.`,
    createdAt: new Date('2024-12-15'),
    updatedAt: new Date(),
    createdBy: '1',
    collaborators: ['1', '2', '3'],
    currentBranch: 'main',
    branches: [
      {
        id: 'main',
        name: 'main',
        createdAt: new Date('2024-12-15'),
        createdBy: '1',
        isDefault: true,
        lastCommit: 'v1'
      },
      {
        id: 'feature-technical',
        name: 'feature/technical-details',
        createdAt: new Date('2024-12-16'),
        createdBy: '2',
        isDefault: false,
        lastCommit: 'v2'
      }
    ],
    versions: [
      {
        id: 'v1',
        branchId: 'main',
        content: '',
        message: 'Initial document creation',
        createdAt: new Date('2024-12-15'),
        createdBy: '1',
        changes: []
      }
    ],
    isPublic: false
  },
  {
    id: '2',
    title: 'Team Meeting Notes - December 2024',
    content: `# Team Meeting Notes - December 16, 2024

## Attendees
- Alice Johnson (Team Lead)
- Bob Smith (Senior Developer) 
- Carol Davis (UX Designer)
- David Wilson (Product Manager)

## Agenda Items

### 1. Project Status Update
- Current sprint progress: **85% complete**
- Remaining tasks:
  - [ ] Implement real-time cursor tracking
  - [ ] Add branch visualization
  - [ ] Complete user permissions system
  - [x] Fix WebSocket connection issues
  - [x] Optimize document loading performance

### 2. Technical Discussion
**Real-time Collaboration Implementation**

Bob presented the current approach using operational transformation:
- Delta-based updates for efficient synchronization
- Conflict resolution using timestamp-based precedence
- Cursor position tracking with user identification

**Challenges identified:**
- Network latency affecting real-time updates
- Memory usage optimization for large documents
- Handling offline/online state transitions

### 3. Design Review
Carol shared the latest UI mockups:
- Simplified toolbar with essential formatting options
- Better visual hierarchy for document structure
- Improved user presence indicators
- Mobile-responsive design considerations

**Feedback:**
- Toolbar icons need better contrast ratios
- Consider collapsible sidebar for small screens
- User avatars should show online/offline status

### 4. Product Roadmap
David outlined the next quarter priorities:

**Q1 2025 Goals:**
1. **Performance Optimization** (Weeks 1-2)
   - Reduce document load time by 40%
   - Implement lazy loading for large documents
   - Optimize WebSocket message frequency

2. **Advanced Features** (Weeks 3-6)
   - Document templates system
   - Export functionality (PDF, Word, Markdown)
   - Advanced search and filtering

3. **Enterprise Features** (Weeks 7-12)
   - Single Sign-On (SSO) integration
   - Advanced user management
   - Audit logging and compliance features

### 5. Action Items

| Task | Owner | Due Date | Status |
|------|-------|----------|--------|
| Implement cursor tracking | Bob | Dec 20 | In Progress |
| Design mobile interface | Carol | Dec 22 | Not Started |
| Setup performance monitoring | Alice | Dec 18 | In Progress |
| Write API documentation | David | Dec 25 | Not Started |

### 6. Next Meeting
**Date:** December 23, 2024  
**Time:** 10:00 AM PST  
**Location:** Conference Room B / Zoom

**Agenda Preview:**
- Demo of cursor tracking feature
- Mobile design review
- Performance metrics analysis
- Holiday break planning

## Notes & Decisions

### Technical Decisions Made:
1. **WebSocket Library:** Decided to continue with native WebSocket implementation rather than Socket.io for better control and performance
2. **State Management:** Will refactor to use Zustand instead of Context API for better performance with frequent updates
3. **Database:** Planning migration to PostgreSQL for better performance and reliability

### Design Decisions Made:
1. **Color Scheme:** Approved the new blue-gray palette for professional appearance
2. **Typography:** Selected Inter font family for better readability
3. **Responsive Breakpoints:** Confirmed mobile-first approach with specific breakpoints

### Product Decisions Made:
1. **Pricing Model:** Will implement freemium model with 3 document limit for free tier
2. **Target Market:** Focusing on small to medium teams (5-50 members) initially
3. **Launch Strategy:** Soft launch in Q2 2025 with select beta customers

## Follow-up Required

- [ ] Bob to share technical architecture document
- [ ] Carol to prepare mobile wireframes for next review
- [ ] Alice to schedule performance testing session
- [ ] David to draft beta program criteria
- [ ] All team members to update time tracking for sprint retrospective

---
*Meeting ended at 11:45 AM*  
*Next meeting: December 23, 2024 at 10:00 AM*`,
    createdAt: new Date('2024-12-16'),
    updatedAt: new Date(),
    createdBy: '1',
    collaborators: ['1', '2', '3', '4'],
    currentBranch: 'main',
    branches: [
      {
        id: 'main',
        name: 'main',
        createdAt: new Date('2024-12-16'),
        createdBy: '1',
        isDefault: true,
        lastCommit: 'v1'
      }
    ],
    versions: [
      {
        id: 'v1',
        branchId: 'main',
        content: '',
        message: 'Meeting notes from December 16',
        createdAt: new Date('2024-12-16'),
        createdBy: '1',
        changes: []
      }
    ],
    isPublic: true
  }
];

export function DocumentProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [documents, setDocuments] = useState<Document[]>(SAMPLE_DOCUMENTS);
  const [activeDocument, setActiveDocument] = useState<Document | null>(null);
  const [activeUsers, setActiveUsers] = useState<ActiveUser[]>([]);
  const [loading, setLoading] = useState(false);

  // Simulate active users for demo
  useEffect(() => {
    if (activeDocument && user) {
      const demoUsers: ActiveUser[] = [
        {
          id: user.id,
          name: user.name,
          color: user.color,
          cursor: 0,
          selection: null,
          lastSeen: new Date()
        }
      ];

      // Add other demo users randomly
      if (Math.random() > 0.5) {
        demoUsers.push({
          id: '2',
          name: 'Bob Smith',
          color: '#10B981',
          cursor: Math.floor(Math.random() * 100),
          selection: null,
          lastSeen: new Date()
        });
      }

      if (Math.random() > 0.7) {
        demoUsers.push({
          id: '3',
          name: 'Carol Davis',
          color: '#F59E0B',
          cursor: Math.floor(Math.random() * 100),
          selection: { start: 50, end: 75 },
          lastSeen: new Date()
        });
      }

      setActiveUsers(demoUsers);
    }
  }, [activeDocument, user]);

  const createDocument = async (title: string): Promise<string> => {
    if (!user) throw new Error('User not authenticated');

    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 500)); // Simulate API call

    const newDocument: Document = {
      id: Date.now().toString(),
      title,
      content: `# ${title}\n\nStart writing your content here...`,
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: user.id,
      collaborators: [user.id],
      currentBranch: 'main',
      branches: [
        {
          id: 'main',
          name: 'main',
          createdAt: new Date(),
          createdBy: user.id,
          isDefault: true,
          lastCommit: 'initial'
        }
      ],
      versions: [
        {
          id: 'initial',
          branchId: 'main',
          content: `# ${title}\n\nStart writing your content here...`,
          message: 'Initial document creation',
          createdAt: new Date(),
          createdBy: user.id,
          changes: []
        }
      ],
      isPublic: false
    };

    setDocuments(prev => [...prev, newDocument]);
    setLoading(false);
    return newDocument.id;
  };

  const openDocument = async (id: string): Promise<void> => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 300));

    const document = documents.find(doc => doc.id === id);
    if (document) {
      setActiveDocument(document);
    }
    setLoading(false);
  };

  const updateDocument = async (id: string, content: string): Promise<void> => {
    setDocuments(prev => prev.map(doc => 
      doc.id === id 
        ? { ...doc, content, updatedAt: new Date() }
        : doc
    ));

    if (activeDocument?.id === id) {
      setActiveDocument(prev => prev ? { ...prev, content, updatedAt: new Date() } : null);
    }
  };

  const createBranch = async (documentId: string, branchName: string, fromBranch = 'main'): Promise<void> => {
    if (!user) return;

    const newBranch: Branch = {
      id: `branch-${Date.now()}`,
      name: branchName,
      createdAt: new Date(),
      createdBy: user.id,
      isDefault: false,
      lastCommit: `commit-${Date.now()}`
    };

    setDocuments(prev => prev.map(doc =>
      doc.id === documentId
        ? { ...doc, branches: [...doc.branches, newBranch] }
        : doc
    ));
  };

  const switchBranch = async (documentId: string, branchId: string): Promise<void> => {
    setDocuments(prev => prev.map(doc =>
      doc.id === documentId
        ? { ...doc, currentBranch: branchId }
        : doc
    ));

    if (activeDocument?.id === documentId) {
      setActiveDocument(prev => prev ? { ...prev, currentBranch: branchId } : null);
    }
  };

  const commitChanges = async (documentId: string, message: string): Promise<void> => {
    if (!user) return;

    const document = documents.find(doc => doc.id === documentId);
    if (!document) return;

    const newVersion: Version = {
      id: `commit-${Date.now()}`,
      branchId: document.currentBranch,
      content: document.content,
      message,
      createdAt: new Date(),
      createdBy: user.id,
      changes: [] // Would calculate actual changes here
    };

    setDocuments(prev => prev.map(doc =>
      doc.id === documentId
        ? { ...doc, versions: [...doc.versions, newVersion] }
        : doc
    ));
  };

  const mergeBranch = async (documentId: string, sourceBranchId: string, targetBranchId: string): Promise<void> => {
    // Simulate merge operation
    await new Promise(resolve => setTimeout(resolve, 1000));
    // Implementation would handle actual merging logic
  };

  const rollbackToVersion = async (documentId: string, versionId: string): Promise<void> => {
    const document = documents.find(doc => doc.id === documentId);
    const version = document?.versions.find(v => v.id === versionId);
    
    if (document && version) {
      await updateDocument(documentId, version.content);
    }
  };

  const addCollaborator = async (documentId: string, userId: string): Promise<void> => {
    setDocuments(prev => prev.map(doc =>
      doc.id === documentId
        ? { ...doc, collaborators: [...doc.collaborators, userId] }
        : doc
    ));
  };

  const removeCollaborator = async (documentId: string, userId: string): Promise<void> => {
    setDocuments(prev => prev.map(doc =>
      doc.id === documentId
        ? { ...doc, collaborators: doc.collaborators.filter(id => id !== userId) }
        : doc
    ));
  };

  const updateUserCursor = (documentId: string, cursor: number, selection?: { start: number; end: number } | null) => {
    if (!user) return;

    setActiveUsers(prev => prev.map(activeUser =>
      activeUser.id === user.id
        ? { ...activeUser, cursor, selection: selection || null, lastSeen: new Date() }
        : activeUser
    ));
  };

  const getDocumentHistory = (documentId: string): Version[] => {
    const document = documents.find(doc => doc.id === documentId);
    return document?.versions || [];
  };

  const compareVersions = (documentId: string, version1Id: string, version2Id: string): Change[] => {
    // Simulate diff calculation
    return [
      {
        type: 'added',
        content: 'New content added in version 2',
        position: 100
      },
      {
        type: 'removed', 
        content: 'Content removed from version 1',
        position: 200
      }
    ];
  };

  return (
    <DocumentContext.Provider value={{
      documents,
      activeDocument,
      activeUsers,
      loading,
      createDocument,
      openDocument,
      updateDocument,
      createBranch,
      switchBranch,
      commitChanges,
      mergeBranch,
      rollbackToVersion,
      addCollaborator,
      removeCollaborator,
      updateUserCursor,
      getDocumentHistory,
      compareVersions
    }}>
      {children}
    </DocumentContext.Provider>
  );
}

export function useDocument() {
  const context = useContext(DocumentContext);
  if (context === undefined) {
    throw new Error('useDocument must be used within a DocumentProvider');
  }
  return context;
}