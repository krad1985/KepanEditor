// 客製線條圖示（經本語言）：取代 lucide 預設圖示，介面與 lucide 相同（size / className）。
// 線條跟隨 currentColor，九個主題共用同一套；小朱砂點是識別記號。
import React from 'react';

const SEAL = '#c0392b';

// 每顆：[路徑 JSX, 朱砂點座標（可省略）]
const PATHS = {
  AlertCircle: [<><circle cx="12" cy="12" r="8.5" /><path d="M12 8v4.5" /></>, [12, 16]],
  AlignLeft: [<path d="M5 6h14M5 10h9M5 14h14M5 18h9" />],
  Bold: [<path d="M7 5h6.5a3.5 3.5 0 0 1 0 7H7zM7 12h7.5a3.5 3.5 0 0 1 0 7H7z" />],
  BookOpen: [<><path d="M12 6.5C10 5 7 4.6 4 5.2v13c3-.6 6-.2 8 1.3 2-1.5 5-1.9 8-1.3v-13c-3-.6-6-.2-8 1.3z" /><path d="M12 6.5v13" /></>, [12, 10.5]],
  BookText: [<><path d="M12 6.5C10 5 7 4.6 4 5.2v13c3-.6 6-.2 8 1.3 2-1.5 5-1.9 8-1.3v-13c-3-.6-6-.2-8 1.3z" /><path d="M12 6.5v13M6.5 8.5h3M6.5 11.5h3M14.5 8.5h3M14.5 11.5h3" /></>],
  ChevronDown: [<path d="M6 9.5 12 15.5 18 9.5" />],
  ChevronRight: [<path d="M9.5 6 15.5 12 9.5 18" />],
  ChevronsDownUp: [<path d="M6 5.5 12 10l6-4.5M6 18.5 12 14l6 4.5" />],
  ChevronsUpDown: [<path d="M6 10 12 5.5 18 10M6 14l6 4.5L18 14" />],
  Columns: [<><rect x="4" y="5" width="7" height="14" rx="1.5" /><rect x="13" y="5" width="7" height="14" rx="1.5" /></>, [12, 12]],
  Copy: [<><rect x="9" y="9" width="10.5" height="10.5" rx="2" /><path d="M15 9V6.5A2 2 0 0 0 13 4.5H6.5a2 2 0 0 0-2 2V13a2 2 0 0 0 2 2H9" /></>],
  Download: [<><path d="M12 4.5v10M7.5 10.5 12 15l4.5-4.5" /><path d="M4.5 19.5h15" /></>, [12, 19.5]],
  DownloadCloud: [<><path d="M12 14.5v-10M7.5 9 12 4.5 16.5 9" /><path d="M4.5 19.5h15" /></>, [12, 19.5]],
  ExternalLink: [<><path d="M14 5h5v5M19 5l-7 7" /><path d="M19 13.5V18a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 18V7a1.5 1.5 0 0 1 1.5-1.5H11" /></>],
  Eye: [<><path d="M3 12c2.5-4 5.5-6 9-6s6.5 2 9 6c-2.5 4-5.5 6-9 6s-6.5-2-9-6z" /><circle cx="12" cy="12" r="3" /></>, [12, 12]],
  FilePlus: [<><path d="M7 3.5h7L19 8.5v12H7z" /><path d="M14 3.5v5h5M12 12v5M9.5 14.5h5" /></>],
  FileText: [<><path d="M7 3.5h7L19 8.5v12H7z" /><path d="M14 3.5v5h5M9.5 13h5M9.5 16.5h5" /></>, [16.5, 18.5]],
  FolderOpen: [<path d="M3.5 7a1.5 1.5 0 0 1 1.5-1.5h4l2 2.5h7.5A1.5 1.5 0 0 1 20 9.5l-1.8 8A1.5 1.5 0 0 1 16.7 19H5.6a1.5 1.5 0 0 1-1.5-1.2L3.5 7z" />],
  GripVertical: [<><circle cx="9" cy="6" r="1.1" fill="currentColor" stroke="none" /><circle cx="15" cy="6" r="1.1" fill="currentColor" stroke="none" /><circle cx="9" cy="12" r="1.1" fill="currentColor" stroke="none" /><circle cx="15" cy="12" r="1.1" fill="currentColor" stroke="none" /><circle cx="9" cy="18" r="1.1" fill="currentColor" stroke="none" /><circle cx="15" cy="18" r="1.1" fill="currentColor" stroke="none" /></>],
  Highlighter: [<><path d="M14.5 4.5 19.5 9.5 11 18H6v-5z" /><path d="M12.5 6.5l5 5M4 21h9" /></>],
  Home: [<><path d="M4 10.5 12 4l8 6.5M6 9v10.5M18 9v10.5M4.5 19.5h15" /><path d="M10 19.5v-6h4v6" /></>, [12, 10.5]],
  ImageIcon: [<><rect x="4" y="5" width="16" height="14" rx="2" /><path d="M4 16l4.5-4.5 3.5 3.5 3-3L20 17" /></>, [16.5, 9]],
  Key: [<><circle cx="8" cy="15" r="4.5" /><path d="M11.5 11.5 20 3M16.5 6.5l3 3M14 9l2.5 2.5" /></>],
  Keyboard: [<><rect x="3" y="7" width="18" height="10.5" rx="2" /><path d="M6.5 10.5h.01M10 10.5h.01M13.5 10.5h.01M17 10.5h.01M7.5 14.5h9" strokeWidth="2.4" /></>],
  Leaf: [<><path d="M5.5 18.5C5.5 10 11 4.5 19.5 4.5c0 8.5-5.5 14-14 14z" /><path d="M5.5 18.5C8 13 12 9 17 6.5" /></>],
  Lightbulb: [<><path d="M12 4c1.8 2.2 2.7 3.8 2.7 5.4a2.7 2.7 0 1 1-5.4 0C9.3 7.8 10.2 6.2 12 4z" /><path d="M5 15.5h14M7 19h10" /></>, [12, 9.5]],
  Link2: [<><path d="M10 14a4.2 4.2 0 0 0 6 0l3-3a4.2 4.2 0 1 0-6-6l-1.5 1.5" /><path d="M14 10a4.2 4.2 0 0 0-6 0l-3 3a4.2 4.2 0 1 0 6 6l1.5-1.5" /></>],
  ListChecks: [<><path d="M4 7l1.8 1.8L9.5 5M4 13l1.8 1.8L9.5 11M4 19l1.8 1.8L9.5 17" /><path d="M13 6.5h7M13 12.5h7M13 18.5h7" /></>],
  ListTree: [<><path d="M12 21v-6M12 15c0-3-4-3.5-5.5-6M12 15c0-3 4-3.5 5.5-6M12 15V8" /></>, [12, 5.5]],
  Loader2: [<path d="M12 3.5a8.5 8.5 0 1 0 8.5 8.5" />],
  Map: [<><path d="M8.5 5 4 7v12l4.5-2 7 2L20 17V5l-4.5 2zM8.5 5v12M15.5 7v12" /></>, [12, 11]],
  MessageSquarePlus: [<><path d="M5 5.5h14v10H12l-4.5 4v-4H5z" /><path d="M12 8.5v4M10 10.5h4" /></>],
  Mic: [<><rect x="9.5" y="3.5" width="5" height="10" rx="2.5" /><path d="M6 11a6 6 0 0 0 12 0M12 17v3.5M8.5 20.5h7" /></>, [12, 8]],
  Palette: [<><path d="M12 4a8 8 0 1 0 0 16c1.4 0 2-1 2-2s-.6-1.6.4-2.4c.8-.7 2-.6 3.1-.6A4 4 0 0 0 21.5 11C21 7 16.8 4 12 4z" /></>, [8.5, 10]],
  PenLine: [<><path d="M16.5 4.5 19.5 7.5 10 17l-4 1 1-4z" /><path d="M14.5 6.5l3 3M4 21h16" /></>],
  Quote: [<path d="M6 17c-1.2 0-2-1-2-2.4V10c0-2.8 1.8-4.6 4.5-5l.4 1.6C7.3 7 6.6 7.8 6.5 9H8.5v6H6zm9 0c-1.2 0-2-1-2-2.4V10c0-2.8 1.8-4.6 4.5-5l.4 1.6c-1.6.4-2.3 1.2-2.4 2.4h2v6H15z" fill="currentColor" stroke="none" />],
  Redo2: [<path d="M15 5.5A7.5 7.5 0 1 1 5 12.5M15 2.8v4h-4" />],
  Save: [<><rect x="4.5" y="6" width="15" height="13" rx="1.5" /><path d="M4.5 10h15" /></>, [12, 14.5]],
  ScrollText: [<><path d="M7 5.5h11a2 2 0 0 1 0 4H8M7 5.5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h11a2 2 0 0 0 0-4H8" /><path d="M10 12.5h6M10 15.5h4" /></>],
  Search: [<><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></>, [11, 11]],
  Send: [<path d="M20.5 3.5 10 14M20.5 3.5 14 20.5l-4-6.5L3.5 10z" />],
  Settings: [<><circle cx="12" cy="12" r="3.2" /><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3M6 6l2.1 2.1M15.9 15.9 18 18M18 6l-2.1 2.1M8.1 15.9 6 18" /></>],
  Shuffle: [<><path d="M4 7h3.5c4.5 0 5 10 9.5 10H20M20 17l-3-3M20 17l-3 3M4 17h3.5c1.8 0 3-1.6 4-3.5M13 10.5c1.2-2 2.4-3.5 4-3.5h3M20 7l-3-3M20 7l-3 3" /></>],
  Sparkles: [<><path d="M9 4.5h6M12 4.5v2M8 6.5h8c1.2 2.6 1.2 6.4 0 9H8c-1.2-2.6-1.2-6.4 0-9zM8 15.5h8M12 15.5V18M10.5 20.5h3" /></>, [12, 11]],
  Swords: [<><path d="M5 4l9.5 9.5M19 4l-9.5 9.5M5 4v3.5L8.5 4M19 4v3.5L15.5 4M13 15l4 4M11 15l-4 4M16.5 13.5l2 2M7.5 13.5l-2 2" /></>],
  Tags: [<><path d="M4 4h7l9 9-7 7-9-9z" /></>, [8, 8]],
  Target: [<><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.8" /></>, [12, 12]],
  Trash2: [<><path d="M5 7h14M10 7V4.5h4V7M7 7l1 12.5h8L17 7M10.5 11v5M13.5 11v5" /></>],
  Type: [<><rect x="5" y="5" width="14" height="14" rx="2" /><path d="M9 9.5h6M12 9.5V16" /></>, [12, 16.5]],
  Undo2: [<path d="M9 5.5A7.5 7.5 0 1 0 19 12.5M9 2.8v4h4" />],
  Users: [<><circle cx="9.5" cy="8.5" r="3.2" /><path d="M4 19.5c.6-3 2.7-4.5 5.5-4.5s4.9 1.5 5.5 4.5M16 5.8a3.2 3.2 0 0 1 0 5.6M17.5 15.3c1.4.7 2.2 2 2.5 4.2" /></>],
  Wand2: [<><path d="M5 19 15.5 8.5M14 4l.7 1.8L16.5 6.5l-1.8.7L14 9l-.7-1.8L11.5 6.5l1.8-.7zM19 10l.5 1.3 1.3.5-1.3.5L19 13.6l-.5-1.3-1.3-.5 1.3-.5z" /></>],
  X: [<path d="M6 6l12 12M18 6L6 18" />],
};

function makeIcon(name) {
  const [paths, seal] = PATHS[name];
  const Icon = ({ size = 16, className = '', style, strokeWidth, ...rest }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth || 1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={{ flexShrink: 0, ...style }}
      aria-hidden="true"
      {...rest}
    >
      {paths}
      {seal && <circle cx={seal[0]} cy={seal[1]} r="1.35" fill={SEAL} stroke="none" />}
    </svg>
  );
  Icon.displayName = name;
  return Icon;
}

export const AlertCircle = makeIcon('AlertCircle');
export const AlignLeft = makeIcon('AlignLeft');
export const Bold = makeIcon('Bold');
export const BookOpen = makeIcon('BookOpen');
export const BookText = makeIcon('BookText');
export const ChevronDown = makeIcon('ChevronDown');
export const ChevronRight = makeIcon('ChevronRight');
export const ChevronsDownUp = makeIcon('ChevronsDownUp');
export const ChevronsUpDown = makeIcon('ChevronsUpDown');
export const Columns = makeIcon('Columns');
export const Copy = makeIcon('Copy');
export const Download = makeIcon('Download');
export const DownloadCloud = makeIcon('DownloadCloud');
export const ExternalLink = makeIcon('ExternalLink');
export const Eye = makeIcon('Eye');
export const FilePlus = makeIcon('FilePlus');
export const FileText = makeIcon('FileText');
export const FolderOpen = makeIcon('FolderOpen');
export const GripVertical = makeIcon('GripVertical');
export const Highlighter = makeIcon('Highlighter');
export const Home = makeIcon('Home');
export const ImageIcon = makeIcon('ImageIcon');
export const Key = makeIcon('Key');
export const Keyboard = makeIcon('Keyboard');
export const Leaf = makeIcon('Leaf');
export const Lightbulb = makeIcon('Lightbulb');
export const Link2 = makeIcon('Link2');
export const ListChecks = makeIcon('ListChecks');
export const ListTree = makeIcon('ListTree');
export const Loader2 = makeIcon('Loader2');
export const Map = makeIcon('Map');
export const MessageSquarePlus = makeIcon('MessageSquarePlus');
export const Mic = makeIcon('Mic');
export const Palette = makeIcon('Palette');
export const PenLine = makeIcon('PenLine');
export const Quote = makeIcon('Quote');
export const Redo2 = makeIcon('Redo2');
export const Save = makeIcon('Save');
export const ScrollText = makeIcon('ScrollText');
export const Search = makeIcon('Search');
export const Send = makeIcon('Send');
export const Settings = makeIcon('Settings');
export const Shuffle = makeIcon('Shuffle');
export const Sparkles = makeIcon('Sparkles');
export const Swords = makeIcon('Swords');
export const Tags = makeIcon('Tags');
export const Target = makeIcon('Target');
export const Trash2 = makeIcon('Trash2');
export const Type = makeIcon('Type');
export const Undo2 = makeIcon('Undo2');
export const Users = makeIcon('Users');
export const Wand2 = makeIcon('Wand2');
export const X = makeIcon('X');
