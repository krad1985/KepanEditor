export const formatRichText = (txt, themeConfig) => {
  if (!txt) return '';
  // 1. HTML escape
  let html = txt.replace(/</g, '&lt;').replace(/>/g, '&gt;');

  // 2. Extract >>> 原文區塊 (連續多行 >>> 合併為一個區塊)
  const originalBlocks = [];
  html = html.replace(/^&gt;&gt;&gt; ?(.*(?:\n&gt;&gt;&gt; ?.*)*)/gm, (match) => {
    const lines = match.split('\n').map(l => l.replace(/^&gt;&gt;&gt; ?/, ''));
    const inner = lines.join('\n');
    const idx = originalBlocks.length;
    originalBlocks.push(inner);
    return `@@ORIGINAL_BLOCK_${idx}@@`;
  });

  // 3. Inline 格式：支援跨行 ( [\s\S] 匹配包含換行 )
  html = html
    .replace(/==([\s\S]*?)==/g, `<mark class="${themeConfig.highlight} px-1 mx-0.5 rounded">$1</mark>`)
    .replace(/\*\*([\s\S]*?)\*\*/g, `<strong class="font-bold ${themeConfig.bold}" style="font-weight: bold;">$1</strong>`);

  // 4. 還原原文區塊
  html = html.replace(/@@ORIGINAL_BLOCK_(\d+)@@/g, (m, idx) => {
    let inner = originalBlocks[Number(idx)] || '';
    // 區塊內也支援重點/粗體（跨行）
    inner = inner
      .replace(/==([\s\S]*?)==/g, `<mark class="${themeConfig.highlight} px-1 mx-0.5 rounded">$1</mark>`)
      .replace(/\*\*([\s\S]*?)\*\*/g, `<strong class="font-bold ${themeConfig.bold}" style="font-weight: bold;">$1</strong>`);
    inner = inner.replace(/\n/g, '<br/>');
    const blockCls = themeConfig.originalBlock || 'bg-amber-50/80 border-l-4 border-amber-500/60 text-amber-900/90';
    return `<div class="${blockCls} my-2 py-2.5 px-3 rounded-r text-[15px] leading-[1.9] font-serif tracking-wide">${inner}</div>`;
  });

  // 5. 剩餘換行轉 <br/>
  return html.replace(/\n/g, '<br/>');
};
