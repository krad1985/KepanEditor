import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ListTree, BookText, Columns, Map, Undo2, Redo2, Palette, Settings, FilePlus, FolderOpen, DownloadCloud, Copy, Save, Search, Keyboard, X, ChevronsUpDown, ChevronsDownUp, Sparkles, BookOpen } from './icons';

const MODES = [
  { key: 'text', label: '原文', icon: BookText },
  { key: 'outline', label: '科判', icon: ListTree },
  { key: 'split', label: '對讀', icon: Columns },
  { key: 'map', label: '鳥瞰', icon: Map },
];

const Header = ({ docTitle, mode, onModeChange, canUndo, canRedo, onUndo, onRedo, onOpenSettings, onNewFile, onImportFile, onCopyMarkdown, onExportJSON, onExportMarkdown, onExportWord, isDark, themeConfig, isThemeMenuOpen, onToggleThemeMenu, onSelectTheme, THEMES, activeThemeKey, onExpandAll, onCollapseAll, onOpenShortcuts, searchQuery, onSearchChange, searchResults, onSearchSelect, onAnalyze, onOpenWenshu }) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const searchRef = useRef(null);
  const exportBtnRef = useRef(null);
  const themeBtnRef = useRef(null);
  const [dropdownPos, setDropdownPos] = useState({ export: null, theme: null });

  useEffect(() => {
    if (searchOpen && searchRef.current) searchRef.current.focus();
  }, [searchOpen]);

  /* 開關 export / theme 時同步計算固定定位 */
  const toggleExport = useCallback(() => {
    if (!exportOpen && exportBtnRef.current) {
      const r = exportBtnRef.current.getBoundingClientRect();
      setDropdownPos(p => ({ ...p, export: { top: r.bottom + 4, left: r.left } }));
    }
    setExportOpen(p => !p);
  }, [exportOpen]);

  const toggleTheme = useCallback(() => {
    if (!isThemeMenuOpen && themeBtnRef.current) {
      const r = themeBtnRef.current.getBoundingClientRect();
      setDropdownPos(p => ({ ...p, theme: { top: r.bottom + 4, left: r.right - 112 } }));
    }
    onToggleThemeMenu();
  }, [isThemeMenuOpen, onToggleThemeMenu]);

  /* 點擊外部關閉 export 與 search */
  useEffect(() => {
    const handler = (e) => {
      if (exportOpen && exportBtnRef.current && !exportBtnRef.current.contains(e.target) && !e.target.closest('[data-export-panel]')) {
        setExportOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [exportOpen]);

  return (
    <header className="app-header px-3 py-2 sticky top-0 z-20">
      <div className="flex items-center gap-0.5 flex-wrap md:flex-nowrap md:overflow-x-auto"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
        {/* 標題 — 題簽：線裝書封面的書籤條 */}
        <h1 className="flex items-center shrink-0 mr-1.5">
          <span className={`tiqian-seal inline-flex items-center justify-center rounded-[3px] px-1.5 shadow-sm ring-1 ring-black/10 bg-[#9e2b25] text-[#fdf6ec] text-[15px] font-bold leading-6 ${themeConfig.isDark ? '' : 'ring-white/40'}`}>
            聞思
          </span>
          <span className="ml-1 w-1 self-stretch rounded-full bg-gradient-to-b from-transparent via-[#9e2b25]/50 to-transparent" aria-hidden="true" />
        </h1>
        <div className="hidden md:block shrink-0 mr-1 leading-tight">
          <div className="text-sm tracking-wide max-w-[180px] truncate">{docTitle || '未命名科判'}</div>
          <div className="text-[11px] tracking-[0.2em] opacity-55">經典科判編輯器</div>
        </div>

        {/* 檔案操作 */}
        <button onClick={onNewFile} className="header-tool p-1.5 rounded-lg shrink-0 transition-colors" title="開新檔"><FilePlus size={16} /></button>
        <label className="header-tool p-1.5 rounded-lg shrink-0 cursor-pointer transition-colors" title="開啟檔案">
          <FolderOpen size={16} /><input type="file" accept=".json,.md,.markdown" onChange={onImportFile} className="hidden" />
        </label>
        <button ref={exportBtnRef} onClick={toggleExport} className="header-tool p-1.5 rounded-lg shrink-0 transition-colors" title="匯出"><DownloadCloud size={16} /></button>

        <div className="header-sep w-px h-6 mx-1 shrink-0" />

        {/* 模式切換 */}
        <div className="mode-group flex rounded-[10px] p-[3px] gap-0.5 shrink-0 mx-auto">
          {MODES.map(opt => { const Icon = opt.icon; const active = mode === opt.key; return (
            <button key={opt.key} onClick={() => onModeChange(opt.key)}
              className={`mode-btn flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-[7px] text-sm transition-colors ${active ? 'active' : ''}`}
              title={opt.label}><Icon size={14} />{opt.label}</button>
          );})}
        </div>

        <div className="header-sep w-px h-6 mx-1 shrink-0" />

        {/* 復原/重做 */}
        <button onClick={onUndo} disabled={!canUndo} className={`p-1 rounded shrink-0 transition-colors ${!canUndo ? 'opacity-30 cursor-not-allowed' : `${themeConfig.btnHover}`}`} title="復原 (Ctrl+Z)"><Undo2 size={16}/></button>
        <button onClick={onRedo} disabled={!canRedo} className={`p-1 rounded shrink-0 transition-colors ${!canRedo ? 'opacity-30 cursor-not-allowed' : `${themeConfig.btnHover}`}`} title="重做 (Ctrl+Y)"><Redo2 size={16}/></button>

        <div className="header-sep w-px h-6 mx-1 shrink-0" />

        {/* 搜尋 */}
        <div className="relative shrink-0">
          {searchOpen ? (
            <div className="flex items-center">
              <input ref={searchRef} type="text" value={searchQuery} onChange={e => onSearchChange(e.target.value)}
                placeholder="搜尋..."
                className="w-28 md:w-40 px-2 py-1 text-sm rounded-lg border border-white/20 bg-black/30 text-[#f3e9cf] placeholder-white/40 outline-none" />
              <button onClick={() => { setSearchOpen(false); onSearchChange(''); }} className={`-ml-5 p-0.5 rounded-full opacity-50 hover:opacity-100 ${themeConfig.btnHover}`}><X size={11} /></button>
              {searchQuery && searchResults && (
                <div className={`absolute top-full left-0 mt-1 w-52 max-h-52 overflow-y-auto rounded-lg shadow-xl border z-50 ${themeConfig.panelBg} ${themeConfig.panelBorder}`}>
                  {searchResults.length === 0 ? (
                    <div className={`px-3 py-2 text-xs opacity-50`}>無符合結果</div>
                  ) : (
                    searchResults.slice(0, 15).map((r, i) => (
                      <button key={`${r.node.id}-${i}`} onMouseDown={() => { onSearchSelect(r.node.id); setSearchOpen(false); onSearchChange(''); }}
                        className={`w-full text-left px-3 py-1.5 text-xs border-b last:border-0 transition-colors ${themeConfig.btnHover} ${themeConfig.border}`}>
                        <div className="font-medium truncate">{r.node.title || '(無標題)'}</div>
                        <div className="opacity-50 truncate mt-0.5 text-[10px]">{r.node.content?.substring(0, 40) || r.node.note?.substring(0, 40) || ''}</div>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          ) : (
            <button onClick={() => setSearchOpen(true)} className="header-tool p-1.5 rounded-lg shrink-0 transition-colors" title="搜尋節點">
              <Search size={16} />
            </button>
          )}
        </div>

        <div className="header-sep w-px h-6 mx-1 shrink-0" />

        {/* 全部展開/收合 — 僅科判模式 */}
        {mode === 'outline' && (
          <>

            <button onClick={onExpandAll} className="header-tool p-1.5 rounded-lg shrink-0 transition-colors" title="全部展開"><ChevronsDownUp size={16} /></button>
            <button onClick={onCollapseAll} className="header-tool p-1.5 rounded-lg shrink-0 transition-colors" title="全部收合"><ChevronsUpDown size={16} /></button>
          </>
        )}

        <div className="ml-auto shrink-0" />

                {/* 文殊讀書法 */}
        <button onClick={onOpenWenshu} className="header-tool p-1.5 rounded-lg shrink-0 transition-colors" title="文殊讀書法參考"><BookOpen size={16} /></button>

        {/* 快捷鍵 */}
        <button onClick={onOpenShortcuts} className="header-tool p-1.5 rounded-lg shrink-0 transition-colors" title="快捷鍵一覽"><Keyboard size={16} /></button>

        {/* AI 整文分析 */}
        <button onClick={onAnalyze} className="header-tool p-1.5 rounded-lg shrink-0 transition-colors" title="AI 整文分析：摘要・金句・標籤"><Sparkles size={16} /></button>

        {/* 主題 (觸發按鈕) */}
        <span ref={themeBtnRef}>
          <button onClick={toggleTheme} className="header-tool p-1.5 rounded-lg shrink-0 transition-colors" title="切換主題"><Palette size={16}/></button>
        </span>

        {/* 設定 */}
        <button onClick={onOpenSettings} className="header-tool p-1.5 rounded-lg shrink-0 transition-colors" title="設定"><Settings size={16}/></button>
      </div>

      {/* 匯出下拉選單 (在 overflow 容器之外 render) */}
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

      {/* 主題下拉選單 (在 overflow 容器之外 render) */}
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
