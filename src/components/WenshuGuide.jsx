import React from 'react';
import { BookOpen, X, Eye, Sparkles, PenLine, Users, Swords, Shuffle, Mic } from 'lucide-react';

const WENSHU_STEPS = [
  { id: 1, title: '一 遍 略觀大意', icon: Eye, desc: '以鳥瞰展開全卷，梳理經文脈絡，找出自己興趣點。' },
  { id: 2, title: '二 遍 觸動驚喜', icon: Sparkles, desc: '以童心與好奇觸動某個詞句，細嚼一段讓你驚喜的話，連結生命。' },
  { id: 3, title: '三 遍 凝心提問', icon: PenLine, desc: '以清淨心鑽讀，從困惑直探究竟，歸納凝心主題。' },
  { id: 4, title: '四 遍 他人激發', icon: Users, desc: '以他人之心提問著讀，如多人共讀討論，打開心胸邊界。' },
  { id: 5, title: '五 遍 立場辯證', icon: Swords, desc: '將聖賢立場從字裡讀出，代入自責反觀回向，破除我執，立起王見。' },
  { id: 6, title: '六 遍 重組貫通', icon: Shuffle, desc: '依據全部讀過：倒讀、跳讀，或任一點即是全部即是一，重整架構脈絡。' },
  { id: 7, title: '七 遍 隨文入觀', icon: Mic, desc: '將自己當作者，跟隨文字諷誦領受，涵泳通達一切法。' },
];

const WenshuGuide = ({ open, onClose, themeConfig, isDark }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="absolute inset-0 bg-black/30 backdrop-blur-[1px]" />
      <div className={`relative w-full max-w-lg max-h-[80vh] rounded-2xl shadow-2xl border flex flex-col overflow-hidden ${themeConfig.panelBg} ${themeConfig.panelBorder}`}>
        <div className={`flex items-center justify-between px-4 py-3 border-b ${themeConfig.border} ${isDark ? 'bg-stone-800/50' : 'bg-amber-50/60'}`}>
          <div className="flex items-center gap-2">
            <BookOpen size={16} className="text-amber-600" />
            <span className="text-sm font-bold">文殊七遍 ・ 讀書方法參考</span>
          </div>
          <button onClick={onClose} className={`p-1.5 rounded-full ${themeConfig.btnHover}`} title="關閉"><X size={16} /></button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3" style={{ scrollbarWidth: 'thin' }}>
          {WENSHU_STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div key={step.id} className={`rounded-xl border p-3 ${themeConfig.panelBg} ${themeConfig.panelBorder}`}>
                <div className="flex items-start gap-3">
                  <div className={`mt-0.5 w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${isDark ? 'bg-amber-900/40 text-amber-300' : 'bg-amber-100 text-amber-700'}`}>
                    <Icon size={14} />
                  </div>
                  <div className="min-w-0">
                    <div className={`text-sm font-bold ${themeConfig.text}`}>{step.title}</div>
                    <div className="text-xs opacity-75 leading-relaxed mt-1">{step.desc}</div>
                  </div>
                </div>
              </div>
            );
          })}
          <div className={`text-xs opacity-60 text-center pt-2 border-t ${themeConfig.border}`}>
            每一遍帶著一點好奇，隨喜讀去 ・ 文殊菩薩讀書法
          </div>
        </div>
      </div>
    </div>
  );
};

export default WenshuGuide;
