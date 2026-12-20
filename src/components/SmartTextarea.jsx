import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Highlighter, Bold, Sparkles, ScrollText, MessageSquarePlus, Link2, ListChecks, Lightbulb } from 'lucide-react';
import { formatRichText, HIGHLIGHT_COLORS } from '../utils/formatUtils';

const SLASH_MENU_ITEMS = [
  { id: 'reflection', label: '心得反思', icon: MessageSquarePlus, template: '\n\n> 💡 **反思：** ' },
  { id: 'question', label: '提出疑問', icon: Lightbulb, template: '\n\n> ❓ **疑問：** ' },
  { id: 'summary', label: '重點摘要', icon: ListChecks, template: '\n\n> 📌 **要點：** ' },
  { id: 'link', label: '插入連結', icon: Link2, template: '\n\n> 🔗 **相關連結：** ' },
];

const SmartTextarea = ({ value, onChange, onSplit, onExplain, onCreateNode, placeholder, className, themeConfig }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [floatBar, setFloatBar] = useState({ show: false, x: 0, y: 0, start: 0, end: 0 });
  const [showColors, setShowColors] = useState(false);
  const [slashOpen, setSlashOpen] = useState(false);
  const [slashCursor, setSlashCursor] = useState(-1);
  const [slashActive, setSlashActive] = useState(0);
  const ref = useRef(null);
  const mirrorRef = useRef(null);
  const barRef = useRef(null);
  const slashRef = useRef(null);
  const selRef = useRef({ start: 0, end: 0 });
  const valueRef = useRef(value);
  valueRef.current = value;

  useEffect(() => {
    if (isEditing && ref.current) {
      ref.current.style.height = 'auto';
      ref.current.style.height = `${ref.current.scrollHeight}px`;
      ref.current.focus();
    }
  }, [isEditing]);

  const hideBar = useCallback(() => { setFloatBar(b => ({ ...b, show: false })); setShowColors(false); }, []);

  const updateFloatBar = useCallback(() => {
    const ta = ref.current;
    if (!ta) return;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    if (start === end) { hideBar(); return; }
    const selText = (value || '').substring(start, end);
    if (!selText.trim()) { hideBar(); return; }

    let mirror = mirrorRef.current;
    if (!mirror) {
      mirror = document.createElement('div');
      mirrorRef.current = mirror;
      mirror.style.position = 'absolute';
      mirror.style.visibility = 'hidden';
      mirror.style.pointerEvents = 'none';
      mirror.style.whiteSpace = 'pre-wrap';
      mirror.style.wordWrap = 'break-word';
      mirror.style.overflow = 'hidden';
      document.body.appendChild(mirror);
    }
    const cs = window.getComputedStyle(ta);
    const props = ['fontFamily','fontSize','fontWeight','fontStyle','letterSpacing','textTransform','wordSpacing','textIndent','whiteSpace','wordWrap','overflowWrap','lineHeight','paddingTop','paddingRight','paddingBottom','paddingLeft','borderTopWidth','borderRightWidth','borderBottomWidth','borderLeftWidth','boxSizing'];
    props.forEach(p => { mirror.style[p] = cs[p]; });
    const taRect = ta.getBoundingClientRect();
    mirror.style.left = (taRect.left + window.scrollX) + 'px';
    mirror.style.top = (taRect.top + window.scrollY) + 'px';
    mirror.style.width = taRect.width + 'px';

    const before = (value || '').substring(0, start);
    const sel = (value || '').substring(start, end);
    mirror.textContent = '';
    mirror.appendChild(document.createTextNode(before));
    const marker = document.createElement('span');
    marker.textContent = sel || '\u200b';
    mirror.appendChild(marker);

    const mirrorRect = mirror.getBoundingClientRect();
    const rects = marker.getClientRects();
    const first = rects.length ? rects[0] : marker.getBoundingClientRect();
    // center above the first line of selection
    const x = first.left - mirrorRect.left + Math.min(first.width, taRect.width) / 2;
    const y = first.top - mirrorRect.top - ta.scrollTop;
    const clampedX = Math.max(80, Math.min(x, taRect.width - 80));
    selRef.current = { start, end };
    setFloatBar({ show: true, x: clampedX, y, start, end });
  }, [value, hideBar]);

  useEffect(() => () => { if (mirrorRef.current) { mirrorRef.current.remove(); mirrorRef.current = null; } }, []);

  useEffect(() => {
    const handleDown = (e) => {
      if (barRef.current && barRef.current.contains(e.target)) return;
      if (slashRef.current && slashRef.current.contains(e.target)) return;
      if (ref.current && ref.current.contains(e.target)) return;
      hideBar();
      setSlashOpen(false);
      setIsEditing(false);
    };
    document.addEventListener('mousedown', handleDown);
    return () => document.removeEventListener('mousedown', handleDown);
  }, [hideBar]);

  const withSelection = (fn) => (e) => {
    e?.preventDefault?.();
    e?.stopPropagation?.();
    const ta = ref.current;
    if (!ta) return;
    // Use the textarea's actual value as source of truth to avoid stale prop issues.
    const v = ta.value ?? valueRef.current ?? '';
    // Prefer live selection when available, else stored ref (stable across renders).
    let start = ta.selectionStart;
    let end = ta.selectionEnd;
    if (!(start >= 0 && end > start && end <= v.length)) {
      start = selRef.current.start;
      end = selRef.current.end;
    }
    if (!(start >= 0 && end > start && end <= v.length)) return;
    fn(ta, start, end, v);
  };

  const commitValue = (ta, nv, ns, ne) => {
    // Update DOM first so selection can be set against the new value immediately.
    ta.value = nv;
    ta.style.height = 'auto';
    ta.style.height = `${ta.scrollHeight}px`;
    selRef.current = { start: ns, end: ne };
    onChange(nv);
    requestAnimationFrame(() => {
      ta.focus();
      try { ta.setSelectionRange(ns, ne); } catch {}
      updateFloatBar();
    });
  };

  const applyFormat = (prefix, suffix) => withSelection((ta, start, end, v) => {
    const sel = v.substring(start, end);
    if (!sel) return;
    const before = v.substring(0, start);
    const after = v.substring(end);
    if (before.endsWith(prefix) && after.startsWith(suffix)) {
      const nv = before.slice(0, before.length - prefix.length) + sel + after.slice(suffix.length);
      const ns = start - prefix.length; const ne = end - prefix.length;
      commitValue(ta, nv, ns, ne);
    } else {
      const nv = before + prefix + sel + suffix + after;
      const ns = start + prefix.length; const ne = end + prefix.length;
      commitValue(ta, nv, ns, ne);
    }
  });

  const applyHighlight = (colorIndex) => withSelection((ta, start, end, v) => {
    const before = v.substring(0, start);
    const sel = v.substring(start, end);
    if (!sel) return;
    const after = v.substring(end);

    // Toggle off if selection is inside an existing ==...== / ==n:...== / ==o:...==
    const m = before.match(/==(o|\d):$|==$/);
    if (m && after.startsWith('==')) {
      const prefixLen = m[0].length;
      const nv = before.slice(0, before.length - prefixLen) + sel + after.slice(2);
      const ns = start - prefixLen; const ne = ns + sel.length;
      commitValue(ta, nv, ns, ne);
      setShowColors(false);
      return;
    }

    // "clear" action: if not wrapped, just close palette.
    if (colorIndex === 0) { setShowColors(false); return; }

    // Avoid nesting: if whole selection is already wrapped, replace wrapper.
    const wrapped = sel.match(/^==(?:(o|\d):)?([\s\S]*?)==$/);
    const inner = wrapped ? wrapped[2] : sel;
    const prefix = `==${colorIndex}:`;
    const nv = before + prefix + inner + '==' + after;
    const ns = start + prefix.length; const ne = ns + inner.length;
    commitValue(ta, nv, ns, ne);
    setShowColors(false);
  });

  const applyOriginal = withSelection((ta, start, end, v) => {
    const before = v.substring(0, start);
    const sel = v.substring(start, end);
    if (!sel) return;
    const after = v.substring(end);

    // toggle off inline ==o:...==
    const m = before.match(/==o:$/);
    if (m && after.startsWith('==')) {
      const prefixLen = m[0].length;
      const nv = before.slice(0, before.length - prefixLen) + sel + after.slice(2);
      const ns = start - prefixLen; const ne = ns + sel.length;
      commitValue(ta, nv, ns, ne);
      return;
    }

    const lineStart = v.lastIndexOf('\n', start - 1) + 1;
    const lineEndIdx = v.indexOf('\n', end);
    const lineEnd = lineEndIdx === -1 ? v.length : lineEndIdx;
    const selectedLines = v.substring(lineStart, lineEnd);
    const allQuoted = selectedLines.split('\n').every(l => l.startsWith('>>>'));

    // toggle off line-level >>> block
    if (allQuoted && selectedLines.trim().length > 0) {
      const newLines = selectedLines.split('\n').map(l => l.replace(/^>>> ?/, '')).join('\n');
      const nv = v.substring(0, lineStart) + newLines + v.substring(lineEnd);
      commitValue(ta, nv, lineStart, lineStart + newLines.length);
      return;
    }

    // Full-line / multi-line selection => use >>> block (original passage)
    const isMultiLine = sel.includes('\n');
    const isFullLine = start === lineStart && (end === lineEnd || end === lineEnd + 1);
    if ((isMultiLine || isFullLine) && selectedLines.trim().length > 0) {
      const newLines = selectedLines.split('\n').map(l => (l.startsWith('>>>') ? l : `>>> ${l}`)).join('\n');
      const nv = v.substring(0, lineStart) + newLines + v.substring(lineEnd);
      commitValue(ta, nv, lineStart, lineStart + newLines.length);
      return;
    }

    // Inline selection within text => use ==o:...== (like highlight/bold)
    // If already wrapped with other marker, replace marker.
    const wrapped = sel.match(/^==(?:(o|\d):)?([\s\S]*?)==$/);
    const inner = wrapped ? wrapped[2] : sel;
    const prefix = '==o:';
    const nv = before + prefix + inner + '==' + after;
    const ns = start + prefix.length; const ne = ns + inner.length;
    commitValue(ta, nv, ns, ne);
  });

  const handleExplain = withSelection((ta, start, end, v) => {
    const sel = (v || '').substring(start, end).trim();
    if (sel && onExplain) onExplain(sel, v);
  });

  const insertSlashTemplate = (item) => {
    const ta = ref.current;
    if (!ta) return;
    const pos = slashCursor >= 0 ? slashCursor : ta.selectionStart;
    const v = value || '';
    const before = v.substring(0, pos - 1); // remove '/'
    const after = v.substring(pos);
    const nv = before + item.template + after;
    onChange(nv);
    setSlashOpen(false);
    setSlashCursor(-1);
    setTimeout(() => { ta.focus(); const p = (pos - 1) + item.template.length; ta.setSelectionRange(p, p); ta.style.height = 'auto'; ta.style.height = `${ta.scrollHeight}px`; }, 0);
  };

  const handleKeyDown = (e) => {
    const ta = ref.current;
    if (!ta) return;

    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      if (slashOpen) { setSlashOpen(false); return; }
      onSplit?.(ta.selectionStart, e.target.value, e.shiftKey);
      setIsEditing(false);
      hideBar();
      return;
    }

    if (slashOpen) {
      if (e.key === 'ArrowDown') { e.preventDefault(); setSlashActive(i => Math.min(i + 1, SLASH_MENU_ITEMS.length - 1)); return; }
      if (e.key === 'ArrowUp') { e.preventDefault(); setSlashActive(i => Math.max(i - 1, 0)); return; }
      if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); insertSlashTemplate(SLASH_MENU_ITEMS[slashActive]); return; }
      if (e.key === 'Escape') { e.preventDefault(); setSlashOpen(false); return; }
    }

    if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'N' || e.key === 'n')) {
      e.preventDefault();
      const start = ta.selectionStart, end = ta.selectionEnd;
      const sel = (value || '').substring(start, end).trim();
      if (sel && onCreateNode) { onCreateNode(sel, start, end, value); setIsEditing(false); hideBar(); }
      return;
    }
    if (e.key === 'Escape') hideBar();
  };

  const handleChange = (e) => {
    const ta = e.target;
    ta.style.height = 'auto';
    ta.style.height = `${ta.scrollHeight}px`;
    const v = e.target.value;
    onChange(v);
    hideBar();

    const pos = ta.selectionStart;
    const charBefore = pos > 0 ? v[pos - 1] : '';
    const charBefore2 = pos > 1 ? v[pos - 2] : '';
    if (charBefore === '/' && (pos === 1 || /[\s\n(\[（「【]/.test(charBefore2))) {
      setSlashOpen(true);
      setSlashCursor(pos);
      setSlashActive(0);
    } else {
      // close if user moved away from the slash
      if (slashOpen) {
        // keep open only while cursor is right after the slash we captured
        if (!(slashCursor === pos && v[pos - 1] === '/')) setSlashOpen(false);
      }
    }
  };

  const handleSelect = () => { requestAnimationFrame(updateFloatBar); };
  const handleClick = () => { if (window.getSelection()?.toString().length > 0) return; setIsEditing(true); };

  if (isEditing) {
    return (
      <div className="relative group/editor w-full">
        {floatBar.show && !slashOpen && (
          <div ref={barRef}
            className={`absolute z-30 flex items-center gap-1 px-1.5 py-1 rounded-lg shadow-lg border ${themeConfig.panelBg} ${themeConfig.panelBorder}`}
            style={{ left: floatBar.x, top: Math.max(floatBar.y - 44, -44), transform: 'translateX(-50%)' }}
            onMouseDown={e => e.preventDefault()}>
            <button onMouseDown={applyOriginal} className={`flex items-center px-1.5 py-1 text-xs rounded transition-colors ${themeConfig.btnHover} text-amber-700 dark:text-amber-300`} title="標記/取消原文"><ScrollText size={14} /></button>
            <div className="w-px h-4 bg-stone-300/60 mx-0.5" />
            <div className="relative flex items-center">
              <button onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); setShowColors(v => !v); }} className={`flex items-center gap-1 px-1.5 py-1 text-xs rounded transition-colors ${themeConfig.btnHover} text-yellow-600 dark:text-yellow-400`} title="螢光筆顏色">
                <Highlighter size={14} />
                <span className="text-[10px] leading-none">▾</span>
              </button>
              {showColors && (
                <div className={`absolute top-full left-1/2 -translate-x-1/2 mt-1 flex items-center gap-1.5 px-2 py-1.5 rounded-lg shadow-lg border ${themeConfig.panelBg} ${themeConfig.panelBorder}`}>
                  {HIGHLIGHT_COLORS.map(c => (
                    <button key={c.id}
                      onMouseDown={applyHighlight(c.id)}
                      title={c.name}
                      className="w-5 h-5 rounded-full border border-black/10 hover:scale-125 transition-transform"
                      style={{ backgroundColor: c.bg }} />
                  ))}
                  <div className="w-px h-4 bg-stone-300/60 mx-0.5" />
                  <button onMouseDown={applyHighlight(0)} title="清除螢光筆" className={`text-[10px] px-1 rounded ${themeConfig.btnHover} opacity-70`}>清除</button>
                </div>
              )}
            </div>
            <button onMouseDown={applyFormat('**', '**')} className={`flex items-center px-1.5 py-1 text-xs rounded transition-colors ${themeConfig.btnHover} text-teal-600 dark:text-teal-400`} title="粗體"><Bold size={14} /></button>
            <div className="w-px h-4 bg-stone-300/60 mx-0.5" />
            <button onMouseDown={handleExplain} className={`flex items-center px-1.5 py-1 text-xs rounded transition-colors ${themeConfig.btnHover} text-purple-600 dark:text-purple-400`} title="AI 解釋"><Sparkles size={14} /></button>
          </div>
        )}

        {slashOpen && (
          <div ref={slashRef} className={`absolute left-0 -top-2 -translate-y-full w-56 rounded-lg shadow-xl border z-30 overflow-hidden ${themeConfig.panelBg} ${themeConfig.panelBorder}`}>
            <div className={`px-3 py-2 text-xs font-bold opacity-60 uppercase tracking-wider border-b ${themeConfig.border}`}>快速插入模板</div>
            {SLASH_MENU_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <button key={item.id} onMouseDown={e => { e.preventDefault(); insertSlashTemplate(item); }}
                  className={`w-full text-left px-3 py-2.5 flex items-center gap-3 text-sm transition-colors ${idx === slashActive ? (themeConfig.isDark ? 'bg-stone-700' : 'bg-stone-100') : ''} ${themeConfig.btnHover}`}>
                  <Icon size={16} className="opacity-70 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        )}

        <textarea
          ref={ref}
          value={value}
          onChange={handleChange}
          onBlur={() => {
            // Delay so toolbar/slash mousedown handlers can run first.
            setTimeout(() => {
              const ae = document.activeElement;
              if (barRef.current && barRef.current.contains(ae)) return;
              if (slashRef.current && slashRef.current.contains(ae)) return;
              if (ref.current && ref.current === ae) return;
              // If selection bar is being interacted with via mouse, outside handler will manage.
              // For keyboard focus leaving the textarea, exit edit mode.
              if (!barRef.current?.contains(ae) && !slashRef.current?.contains(ae)) {
                hideBar();
                setSlashOpen(false);
                setIsEditing(false);
              }
            }, 0);
          }}
          onKeyDown={handleKeyDown}
          onMouseUp={handleSelect}
          onKeyUp={handleSelect}
          onSelect={handleSelect}
          onScroll={() => { if (floatBar.show) requestAnimationFrame(updateFloatBar); }}
          className={`${className} resize-none overflow-hidden outline-none block w-full bg-transparent`}
          placeholder={placeholder}
        />
      </div>
    );
  }

  return (
    <div
      onClick={handleClick}
      className={`${className} cursor-text whitespace-pre-wrap block w-full ${value ? 'min-h-[1.5rem]' : 'min-h-[1rem]'}`}
      dangerouslySetInnerHTML={{ __html: value ? formatRichText(value, themeConfig) : `<div class="opacity-0 hover:opacity-50 transition-opacity italic text-sm select-none py-0.5 ${themeConfig.placeholder}">點擊新增內容...</div>` }}
    />
  );
};

export default SmartTextarea;
