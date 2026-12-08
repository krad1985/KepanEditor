import React, { useState, useRef, useEffect } from 'react';
import { Settings, Download, Undo2, Redo2, FilePlus, FolderOpen, Palette, FileText, Copy, Save, ChevronsDownUp, ChevronsUpDown, Keyboard, Sparkles, Search, X, Map as MapIcon, BookOpen } from 'lucide-react';

const Header = ({ mode, onModeChange, canUndo, canRedo, onUndo, onRedo, onOpenSettings, onNewFile, onImportFile, onCopyMarkdown, onExportJSON, onExportMarkdown, onExportWord, isDark, themeConfig, isThemeMenuOpen, onToggleThemeMenu, onSelectTheme, THEMES, activeThemeKey, onExpandAll, onCollapseAll, onOpenShortcuts, searchQuery, onSearchChange, searchResults, onSearchSelect, onAnalyze, onOpenWenshu }) => {
  const [exportOpen, setExportOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const exportRef = useRef(null);
  const searchRef = useRef(null);
  const searchInputRef = useRef(null);
  const themeBtnRef = useRef(null);
  const exportBtnRef = useRef(null);
  const [dropdownPos, setDropdownPos] = useState({ theme: null, export: null });

  useEffect(() => {
    const handler = (e) => {
      if (exportRef.current && !exportRef.current.contains(e.target)) setExportOpen(false);
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault();
        setSearchOpen(true);
        setTimeout(() => searchInputRef.current?.focus(), 50);
      }
      if (e.key === 'Escape' && searchOpen) {
        setSearchOpen(false);
        onSearchChange('');
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [searchOpen, onSearchChange]);

  const openExport = () => {
    if (!exportOpen && exportBtnRef.current) {
      const r = exportBtnRef.current.getBoundingClientRect();
      setDropdownPos(p => ({ ...p, export: { top: r.bottom + 4, left: r.right - 176 } }));
    }
    setExportOpen(v => !v);
  };

  const toggleTheme = () => {
    if (!isThemeMenuOpen && themeBtnRef.current) {
      const r = themeBtnRef.current.getBoundingClientRect();
      setDropdownPos(p => ({ ...p, theme: { top: r.bottom + 4, left: r.right - 112 } }));
    }
    onToggleThemeMenu();
  };

  return (
    <header className={`${themeConfig.headerBg} border-b ${themeConfig.border} h-10 md:h-12 flex items-center px-2 md:px-4 shrink-0 gap-1 md:gap-2 z-10 shadow-sm overflow-hidden`}>
      <div className="flex items-center gap-1.5 md:gap-2 shrink min-w-0 mr-auto">
        <div className="w-6 h-6 md:w-7 md:h-7 bg-teal-700 rounded flex items-center justify-center text-white font-serif font-bold text-sm shrink-0">K</div>
        <div className="shrink-0 leading-tight min-w-0 flex items-baseline gap-1.5">
          <div className="text-xs md:text-sm font-bold tracking-widest whitespace-nowrap">科判編輯器</div>
          <div className="hidden md:inline text-[10px] tiqian-seal whitespace-nowrap" style={{ color: 'rgba(176,124,56,0.9)' }}>提牽義理・弘法津梁</div>
        </div>

        <div className={`hidden md:flex p-0.5 rounded-md border ${themeConfig.border} ${isDark ? 'bg-stone-800' : 'bg-stone-100'} ml-1 md:ml-3 shrink-0`}>
          {[{ k: 'outline', label: '科判' }, { k: 'text', label: '原文' }, { k: 'split', label: '雙欄' }, { k: 'map', label: '心智圖' }].map(m => (
            <button key={m.k} onClick={() => onModeChange(m.k)}
              className={`px-2 md:px-3 py-0.5 text-xs rounded transition-colors ${mode === m.k ? (isDark ? 'bg-stone-700 text-teal-300 shadow-sm font-medium' : 'bg-white text-teal-700 shadow-sm font-medium') : 'opacity-50 hover:opacity-100'}`}>
              {m.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-0.5 ml-1 md:ml-2 shrink-0">
          <button onClick={onUndo} disabled={!canUndo} className={`p-1 rounded shrink-0 ${canUndo ? themeConfig.btnHover : 'opacity-25 cursor-default'}`} title="復原 (Ctrl+Z)"><Undo2 size={14} /></button>
          <button onClick={onRedo} disabled={!canRedo} className={`p-1 rounded shrink-0 ${canRedo ? themeConfig.btnHover : 'opacity-25 cursor-default'}`} title="重做 (Ctrl+Y)"><Redo2 size={14} /></button>
        </div>

        <div className={`hidden sm:flex items-center gap-0.5 ml-1 border-l pl-1 md:ml-2 md:pl-2 ${themeConfig.border} shrink-0`}>
          <button onClick={onNewFile} className={`p-1 rounded shrink-0 opacity-60 hover:opacity-100 ${themeConfig.btnHover}`} title="新增檔案"><FilePlus size={14} /></button>
          <button onClick={onImportFile} className={`p-1 rounded shrink-0 opacity-60 hover:opacity-100 ${themeConfig.btnHover}`} title="匯入 JSON"><FolderOpen size={14} /></button>
          <div className="relative" ref={exportRef}>
            <button ref={exportBtnRef} onClick={openExport} className={`p-1 rounded shrink-0 opacity-60 hover:opacity-100 flex items-center gap-0.5 ${themeConfig.btnHover}`} title="匯出">
              <Download size={14} /><span className="hidden lg:inline text-xs">匯出</span>
            </button>
          </div>
        </div>
      </div>

      <div className="hidden sm:flex items-center gap-1 md:gap-2 shrink-0">
        <div className="relative" ref={searchRef}>
          {searchOpen ? (
            <div className={`flex items-center gap-1 rounded border px-2 py-0.5 ${themeConfig.panelBg} ${themeConfig.panelBorder}`}>
              <Search size={12} className="opacity-40 shrink-0" />
              <input ref={searchInputRef} value={searchQuery} onChange={e => onSearchChange(e.target.value)}
                placeholder="搜尋科判..."
                className="bg-transparent text-xs outline-none w-28 md:w-40"
                onKeyDown={e => { if (e.key === 'Escape') { setSearchOpen(false); onSearchChange(''); } }} />
              {searchQuery && <span className="text-[10px] opacity-40 shrink-0">{searchResults.length}</span>}
              <button onClick={() => { setSearchOpen(false); onSearchChange(''); }} className="opacity-40 hover:opacity-100"><X size={12} /></button>
            </div>
          ) : (
            <button onClick={() => { setSearchOpen(true); setTimeout(() => searchInputRef.current?.focus(), 50); }} className={`p-1 rounded shrink-0 opacity-60 hover:opacity-100 ${themeConfig.btnHover}`} title="搜尋 (Ctrl+F)"><Search size={14} /></button>
          )}
          {searchOpen && searchQuery && searchResults.length > 0 && (
            <div className={`absolute top-full right-0 mt-1 w-64 max-h-60 overflow-y-auto rounded shadow-xl border z-50 ${themeConfig.panelBg} ${themeConfig.panelBorder}`}>
              {searchResults.slice(0, 12).map(r => (
                <button key={r.id} onClick={() => { onSearchSelect(r.id); }}
                  className={`w-full text-left px-3 py-1.5 text-xs truncate ${themeConfig.btnHover} ${themeConfig.text}`}>
                  <span className="opacity-40 mr-1">L{r.depth + 1}</span>{r.title || '(無標題)'}
                </button>
              ))}
              {searchResults.length > 12 && <div className="px-3 py-1 text-[10px] opacity-40">還有 {searchResults.length - 12} 筆...</div>}
            </div>
          )}
        </div>

        {mode === 'outline' && (
          <>
            <button onClick={onExpandAll} className={`p-1 rounded shrink-0 opacity-60 hover:opacity-100 ${themeConfig.btnHover}`} title="全部展開"><ChevronsDownUp size={14} /></button>
            <button onClick={onCollapseAll} className={`p-1 rounded shrink-0 opacity-60 hover:opacity-100 ${themeConfig.btnHover}`} title="全部收合"><ChevronsUpDown size={14} /></button>
          </>
        )}

        <button onClick={onOpenWenshu} className={`p-1 rounded shrink-0 opacity-60 hover:opacity-100 ${themeConfig.btnHover}`} title="文殊讀書法參考"><BookOpen size={14} /></button>
        <button onClick={onOpenShortcuts} className={`p-1 rounded shrink-0 opacity-60 hover:opacity-100 ${themeConfig.btnHover}`} title="快捷鍵一覽"><Keyboard size={14} /></button>
        <button onClick={onAnalyze} className={`p-1 rounded shrink-0 opacity-60 hover:opacity-100 ${themeConfig.btnHover}`} title="AI 結構分析：摘要・金句・疑問"><Sparkles size={14} /></button>

        <span ref={themeBtnRef}>
          <button onClick={toggleTheme} className={`p-1 rounded shrink-0 opacity-60 hover:opacity-100 ${themeConfig.btnHover}`} title="切換主題"><Palette size={14}/></button>
        </span>

        <button onClick={onOpenSettings} className={`p-1 rounded shrink-0 opacity-60 hover:opacity-100 ${themeConfig.btnHover}`} title="設定"><Settings size={14}/></button>
      </div>

      {exportOpen && dropdownPos.export && (
        <div data-export-panel
          className={`fixed w-44 rounded shadow-xl border overflow-hidden z-50 ${themeConfig.panelBg} ${themeConfig.panelBorder}`}
          style={{ top: dropdownPos.export.top, left: dropdownPos.export.left }}>
          <button onClick={() => { onCopyMarkdown(); setExportOpen(false); }} className={`w-full text-left px-3 py-1.5 text-xs flex items-center gap-2 ${themeConfig.btnHover}`}><Copy size={11} /> 複製 Markdown (Notion)</button>
          <div className={`h-px w-full ${themeConfig.border}`} />
          <button onClick={() => { onExportJSON(); setExportOpen(false); }} className={`w-full text-left px-3 py-1.5 text-xs flex items-center gap-2 ${themeConfig.btnHover}`}><Save size={11} /> 備份 JSON</button>
          <div className={`h-px w-full ${themeConfig.border}`} />
          <button onClick={() => { onExportMarkdown(); setExportOpen(false); }} className={`w-full text-left px-3 py-1.5 text-xs flex items-center gap-2 ${themeConfig.btnHover}`}><Save size={11} /> 匯出 Markdown (Obsidian)</button>
          <div className={`h-px w-full ${themeConfig.border}`} />
          <button onClick={() => { onExportWord(); setExportOpen(false); }} className={`w-full text-left px-3 py-1.5 text-xs flex items-center gap-2 ${themeConfig.btnHover}`}><Save size={11} /> 匯出 Word (.docx)</button>
        </div>
      )}

      {isThemeMenuOpen && dropdownPos.theme && (
        <div className={`fixed w-28 rounded-md shadow-xl border overflow-hidden z-50 ${themeConfig.panelBg} ${themeConfig.panelBorder}`}
          style={{ top: dropdownPos.theme.top, left: dropdownPos.theme.left }}>
          {Object.entries(THEMES).map(([k, t]) => (
            <button key={k} onClick={() => { onSelectTheme(k); onToggleThemeMenu(); }} className={`w-full text-left px-3 py-1.5 text-xs transition-colors ${activeThemeKey === k ? themeConfig.bold : themeConfig.text} ${themeConfig.btnHover}`}>{t.name}</button>
          ))}
        </div>
      )}
    </header>
  );
};

export default Header;
