import React from 'react';
import {
  Bold, Italic, Underline, Type, List, ListOrdered,
  Link, Quote, Code, Image, Minus, AlignLeft,
  AlignCenter, AlignRight, Undo, Redo
} from 'lucide-react';

interface Document {
  id: string;
  title: string;
  content: string;
}

interface DocumentToolbarProps {
  document: Document;
  onBold: () => void;
  onItalic: () => void;
  onUnderline: () => void;
  onHeading: (level: number) => void;
  onList: () => void;
  onLink: () => void;
}

export default function DocumentToolbar({
  document,
  onBold,
  onItalic,
  onUnderline,
  onHeading,
  onList,
  onLink
}: DocumentToolbarProps) {
  const toolbarGroups = [
    // Text Formatting
    [
      { icon: Undo, label: 'Undo', action: () => {}, shortcut: '⌘Z' },
      { icon: Redo, label: 'Redo', action: () => {}, shortcut: '⌘⇧Z' },
    ],
    [
      { icon: Bold, label: 'Bold', action: onBold, shortcut: '⌘B' },
      { icon: Italic, label: 'Italic', action: onItalic, shortcut: '⌘I' },
      { icon: Underline, label: 'Underline', action: onUnderline, shortcut: '⌘U' },
    ],
    // Headings and Structure
    [
      { icon: Type, label: 'Heading 1', action: () => onHeading(1), shortcut: '⌘⌥1' },
      { icon: Type, label: 'Heading 2', action: () => onHeading(2), shortcut: '⌘⌥2' },
      { icon: Type, label: 'Heading 3', action: () => onHeading(3), shortcut: '⌘⌥3' },
    ],
    // Lists and Alignment
    [
      { icon: List, label: 'Bullet List', action: onList, shortcut: '⌘⇧8' },
      { icon: ListOrdered, label: 'Numbered List', action: () => {}, shortcut: '⌘⇧7' },
      { icon: Quote, label: 'Quote', action: () => {}, shortcut: '⌘⇧9' },
    ],
    [
      { icon: AlignLeft, label: 'Align Left', action: () => {}, shortcut: '⌘⇧L' },
      { icon: AlignCenter, label: 'Align Center', action: () => {}, shortcut: '⌘⇧E' },
      { icon: AlignRight, label: 'Align Right', action: () => {}, shortcut: '⌘⇧R' },
    ],
    // Media and Links
    [
      { icon: Link, label: 'Insert Link', action: onLink, shortcut: '⌘K' },
      { icon: Image, label: 'Insert Image', action: () => {}, shortcut: '⌘⌥I' },
      { icon: Code, label: 'Code Block', action: () => {}, shortcut: '⌘⌥C' },
      { icon: Minus, label: 'Horizontal Rule', action: () => {}, shortcut: '⌘⌥-' },
    ],
  ];

  return (
    <div className="border-b border-gray-200 bg-white sticky top-0 z-10">
      <div className="px-6 py-3">
        <div className="flex items-center space-x-1">
          {toolbarGroups.map((group, groupIndex) => (
            <React.Fragment key={groupIndex}>
              {groupIndex > 0 && (
                <div className="w-px h-6 bg-gray-300 mx-2"></div>
              )}
              <div className="flex items-center space-x-1">
                {group.map((tool, index) => (
                  <button
                    key={index}
                    onClick={tool.action}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors group relative"
                    title={`${tool.label} ${tool.shortcut}`}
                  >
                    <tool.icon className="h-4 w-4 text-gray-600" />
                    
                    {/* Tooltip */}
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                      {tool.label}
                      {tool.shortcut && (
                        <span className="ml-2 text-gray-300">{tool.shortcut}</span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Quick Actions Bar */}
      <div className="px-6 py-2 bg-gray-50 border-t border-gray-100">
        <div className="flex items-center space-x-4 text-sm text-gray-600">
          <div className="flex items-center space-x-2">
            <span>Format:</span>
            <select className="border-0 bg-transparent text-gray-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 rounded px-1">
              <option>Normal</option>
              <option>Heading 1</option>
              <option>Heading 2</option>
              <option>Heading 3</option>
              <option>Code</option>
              <option>Quote</option>
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <span>Font:</span>
            <select className="border-0 bg-transparent text-gray-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 rounded px-1">
              <option>Inter</option>
              <option>Roboto</option>
              <option>Georgia</option>
              <option>Times New Roman</option>
              <option>Courier New</option>
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <span>Size:</span>
            <select className="border-0 bg-transparent text-gray-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 rounded px-1">
              <option>14px</option>
              <option>16px</option>
              <option>18px</option>
              <option>20px</option>
              <option>24px</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}