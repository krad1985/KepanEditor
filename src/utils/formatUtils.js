export const HIGHLIGHT_COLORS = [
  { id: 1, name: '黃', bg: '#FEF08A', color: '#713F12' },
  { id: 2, name: '綠', bg: '#BBF7D0', color: '#14532D' },
  { id: 3, name: '藍', bg: '#BFDBFE', color: '#1E3A8A' },
  { id: 4, name: '粉', bg: '#FBCFE8', color: '#831843' },
  { id: 5, name: '橘', bg: '#FED7AA', color: '#7C2D12' },
  { id: 6, name: '紫', bg: '#DDD6FE', color: '#4C1D95' },
];

const colorMap = Object.fromEntries(HIGHLIGHT_COLORS.map(c => [String(c.id), c]));

const highlightMark = (inner, colorId) => {
  const c = colorMap[String(colorId)] || HIGHLIGHT_COLORS[0];
  return `<mark class="hl hl-${c.id} px-1 mx-0.5 rounded" style="background:${c.bg};color:${c.color};padding-left:2px;padding-right:2px;border-radius:2px;">${inner}</mark>`;
};

const originalInlineMark = (inner, themeConfig) => {
  const cls = themeConfig.originalInline || (themeConfig.isDark
    ? 'color:#FCD34D;background:rgba(120,53,15,0.25);border-bottom:1px solid rgba(252,211,77,0.45);'
    : 'color:#92400E;background:rgba(253,230,138,0.25);border-bottom:1px solid rgba(146,64,14,0.35);');
  // cls may be a tailwind class string or inline style string; detect
  if (cls.includes(':')) {
    return `<span class="original-inline px-0.5 rounded-sm" style="${cls}padding-left:2px;padding-right:2px;border-radius:2px;font-family:ui-serif,Georgia,'Noto Serif TC',serif;">${inner}</span>`;
  }
  return `<span class="original-inline px-0.5 rounded-sm ${cls}" style="padding-left:2px;padding-right:2px;border-radius:2px;font-family:ui-serif,Georgia,'Noto Serif TC',serif;">${inner}</span>`;
};

const applyInline = (html, themeConfig) => {
  // ==o:text== original inline, ==n:text== numbered highlight, ==text== default highlight
  html = html.replace(/==(?:(o|d):)?([sS]*?)==/g, (m, tag, inner) => {
    if (tag === 'o') return originalInlineMark(inner, themeConfig);
    return highlightMark(inner, tag || '1');
  });
  // bold
  html = html.replace(/**([sS]*?)**/g, `<strong class="font-bold ${themeConfig.bold}" style="font-weight: bold;">$1</strong>`);
  return html;
};

export const formatRichText = (txt, themeConfig) => {
  if (!txt) return '';
  // 1. HTML escape
  let html = txt.replace(/</g, '&lt;').replace(/>/g, '&gt;');

  // 2. Extract >>> original blocks (consecutive >>> lines grouped)
  const originalBlocks = [];
  html = html.replace(/^&gt;&gt;&gt; ?(.*(?:
&gt;&gt;&gt; ?.*)*)/gm, (match) => {
    const lines = match.split('
').map(l => l.replace(/^&gt;&gt;&gt; ?/, ''));
    const inner = lines.join('
');
    const idx = originalBlocks.length;
    originalBlocks.push(inner);
    return `@@ORIGINAL_BLOCK_${idx}@@`;
  });

  // 3. Inline formatting
  html = applyInline(html, themeConfig);

  // 4. Restore original blocks
  html = html.replace(/@@ORIGINAL_BLOCK_(d+)@@/g, (m, idx) => {
    let inner = originalBlocks[Number(idx)] || '';
    inner = applyInline(inner, themeConfig);
    inner = inner.replace(/
/g, '<br/>');
    const blockCls = themeConfig.originalBlock || 'bg-amber-50/80 border-l-4 border-amber-500/60 text-amber-900/90';
    return `<div class="${blockCls} my-2 py-2.5 px-3 rounded-r text-[15px] leading-[1.9] font-serif tracking-wide">${inner}</div>`;
  });

  // 5. Remaining newlines
  return html.replace(/
/g, '<br/>');
};
