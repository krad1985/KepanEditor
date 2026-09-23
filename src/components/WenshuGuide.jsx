import React, { useState, useEffect } from 'react';
import { BookOpen, ChevronUp, ChevronDown, Check, Sparkles, Eye, PenLine, Users, Swords, Shuffle, Mic } from 'lucide-react';

const WENSHU_STEPS = [
  { id: 1, title: '一 · 宗旨速覽', icon: Eye, desc: '以敏銳洞察力快速瀏覽，找出全書中心宗旨，提出自己的觀點。', hint: '在根節點寫下你認為的中心宗旨', actionLabel: null },
  { id: 2, title: '二 · 觸動貫穿', icon: Sparkles, desc: '以深沉感受尋找最觸動你的那一點，穿連一章直至貫穿全書，反觀生命。', hint: '用 ==重點== 標記觸動句，寫下感受', actionLabel: null },
  { id: 3, title: '三 · 安立章題', icon: PenLine, desc: '以平靜心細讀，使血脈骨架朗達於心，每章安立主題。', hint: '切換到科判模式建立子標題', actionLabel: '前往科判', mode: 'outline' },
  { id: 4, title: '四 · 他人視角', icon: Users, desc: '用別人的心情與角度重讀，如多人共讀討論，打開心胸侷限。', hint: '選一段文字按「消文」請 AI 扮演他方提問', actionLabel: null },
  { id: 5, title: '五 · 論辯疑難', icon: Swords, desc: '就疑難問題通閱全書，四面八方提問回答，格局放寬，疑難大增。', hint: '為疑難處新增子節點，記錄正反詰問', actionLabel: null },
  { id: 6, title: '六 · 交錯貫通', icon: Shuffle, desc: '次第交錯而讀：反推、跳讀，體會任一點即是面即是體，掌握架構精神。', hint: '試試鳥瞰模式或拖曳科判重組次第', actionLabel: '鳥瞰', mode: 'map' },
  { id: 7, title: '七 · 旁引講說', icon: Mic, desc: '視自己為作者，旁徵博引譬喻佐證，完整講說此書。', hint: '匯出 Word / Markdown 準備講稿', actionLabel: null },
];

const STORAGE_KEY = 'kepan_wenshu_progress';

const WenshuGuide = ({ themeConfig, isDark, onModeChange }) => {
  const [expanded, setExpanded] = useState(false);
  const [progress, setProgress] = useState(() => {
    try { const s = localStorage.getItem(STORAGE_KEY); return s ? JSON.parse(s) : Array(7).fill(false); } catch { return Array(7).fill(false); }
  });

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); } catch {}
  }, [progress]);

  const toggle = (idx) => setProgress(p => { const n = [...p]; n[idx] = !n[idx]; return n; });
  const completed = progress.filter(Boolean).length;

  if (!expanded) {
    return (
      <button onClick={() => setExpanded(true)}
        className={`fixed bottom-6 right-6 z-30 flex items-center gap-2 px-4 py-2.5 rounded-full shadow-lg border text-sm font-medium transition-all hover:scale-105 ${isDark ? 'bg-stone-800 border-stone-700 text-amber-200' : 'bg-white border-amber-200 text-amber-800'} `}>
        <BookOpen size={16} className="text-amber-600" />
        文殊七遍
        <span className={`ml-1 px-1.5 py-0.5 rounded text-xs ${isDark ? 'bg-stone-700 text-stone-300' : 'bg-amber-100 text-amber-700'}`}>{completed}/7</span>
        <ChevronUp size={14} className="opacity-60" />
      </button>
    );
  }

  return (
    <div className={`fixed bottom-6 right-6 z-30 w-[360px] max-h-[78vh] rounded-2xl shadow-2xl border flex flex-col overflow-hidden ${themeConfig.panelBg} ${themeConfig.panelBorder}`}>
      <div className={`flex items-center justify-between px-4 py-3 border-b ${themeConfig.border} ${isDark ? 'bg-stone-800/50' : 'bg-amber-50/60'}`}>
        <div className="flex items-center gap-2">
          <BookOpen size={16} className="text-amber-600" />
          <span className="text-sm font-bold">文殊七遍 · 讀書次第</span>
          <span className={`px-1.5 py-0.5 rounded text-xs ${isDark ? 'bg-stone-700 text-stone-300' : 'bg-amber-100 text-amber-700'}`}>{completed}/7</span>
        </div>
        <button onClick={() => setExpanded(false)} className={`p-1 rounded-full ${themeConfig.btnHover}`}><ChevronDown size={16} /></button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2.5" style={{ scrollbarWidth: 'thin' }}>
        {WENSHU_STEPS.map((step, idx) => {
          const Icon = step.icon;
          const done = progress[idx];
          return (
            <div key={step.id} className={`relative rounded-xl border p-3 transition-colors ${done ? (isDark ? 'bg-amber-900/20 border-amber-700/30' : 'bg-amber-50 border-amber-200') : `${themeConfig.panelBg} ${themeConfig.panelBorder}`}`}>
              <div className="flex items-start gap-2.5">
                <button onClick={() => toggle(idx)}
                  className={`mt-0.5 w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-colors ${done ? 'bg-amber-500 border-amber-500 text-white' : `${themeConfig.panelBorder} ${themeConfig.btnHover}`}`}>
                  {done && <Check size={12} strokeWidth={3} />}
                </button>
                <div className="flex-1 min-w-0">
                  <div className={`flex items-center gap-1.5 text-sm font-bold ${done ? 'text-amber-700 dark:text-amber-300' : themeConfig.text}`}>
                    <Icon size={13} className={done ? 'text-amber-600' : 'opacity-50'} />
                    {step.title}
                  </div>
                  <div className="text-xs opacity-70 leading-relaxed mt-1">{step.desc}</div>
                  <div className={`mt-2 text-xs px-2 py-1 rounded ${isDark ? 'bg-black/20 text-amber-200/80' : 'bg-amber-100/70 text-amber-800/80'}`}>💡 {step.hint}</div>
                </div>
              </div>
              {step.actionLabel && onModeChange && (
                <button onClick={() => onModeChange(step.mode)}
                  className={`mt-2 ml-7 text-xs px-2.5 py-1 rounded-full border ${isDark ? 'border-stone-600 hover:bg-stone-700 text-stone-300' : 'border-amber-300 hover:bg-amber-100 text-amber-700'}`}>
                  {step.actionLabel} →
                </button>
              )}
            </div>
          );
        })}
        <div className={`text-xs opacity-50 text-center py-2 border-t mt-2 ${themeConfig.border}`}>
          每一遍都做一點筆記，對照前後得失 · 此乃文殊讀書法
        </div>
      </div>
    </div>
  );
};

export default WenshuGuide;
