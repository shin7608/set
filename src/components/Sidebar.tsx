import React from 'react';
import { Sparkles, Eye, RotateCcw } from 'lucide-react';
import HistoryLog from './HistoryLog';
import { MatchedSet } from '../hooks/useSetGame';

interface SidebarProps {
  history: MatchedSet[];
  onHintClick: () => void;
  onAnswersClick: () => void;
  onResetClick: () => void;
}

export default function Sidebar({
  history,
  onHintClick,
  onAnswersClick,
  onResetClick
}: SidebarProps) {
  return (
    <aside className="sidebar-section w-full lg:w-[320px] flex flex-col gap-6 flex-shrink-0">
      {/* Matched Sets Logger Panel */}
      <div className="panel-card glass-panel p-5 flex-1 flex flex-col shadow-lg">
        <HistoryLog history={history} />
      </div>

      {/* Button Control Panel */}
      <div className="panel-card glass-panel p-5 flex flex-col gap-3 shadow-lg">
        <div className="grid grid-cols-2 gap-3">
          {/* Hint Button */}
          <button
            onClick={onHintClick}
            className="btn btn-secondary flex items-center justify-center gap-2 border border-slate-900/8 bg-slate-900/[0.03] hover:bg-slate-900/[0.06] hover:-translate-y-0.5 active:translate-y-0 text-slate-800 font-bold rounded-xl py-3 text-sm tracking-wide uppercase transition-all duration-200"
          >
            <Sparkles className="w-4.5 h-4.5 text-neon-green" />
            <span>HINT</span>
          </button>

          {/* Answers Button */}
          <button
            onClick={onAnswersClick}
            className="btn btn-secondary flex items-center justify-center gap-2 border border-slate-900/8 bg-slate-900/[0.03] hover:bg-slate-900/[0.06] hover:-translate-y-0.5 active:translate-y-0 text-slate-800 font-bold rounded-xl py-3 text-sm tracking-wide uppercase transition-all duration-200"
          >
            <Eye className="w-4.5 h-4.5 text-neon-cyan" />
            <span>정답보기</span>
          </button>
        </div>

        {/* Reset Button */}
        <button
          onClick={onResetClick}
          className="btn btn-primary flex items-center justify-center gap-2 bg-gradient-to-r from-neon-cyan to-[#00d2ff] hover:brightness-110 hover:-translate-y-0.5 active:translate-y-0 shadow-[0_4px_15px_rgba(0,242,254,0.2)] hover:shadow-[0_6px_20px_rgba(0,136,204,0.25)] text-white font-extrabold rounded-xl py-3.5 text-sm tracking-wide uppercase transition-all duration-200"
        >
          <RotateCcw className="w-4.5 h-4.5" />
          <span>RESET GAME</span>
        </button>
      </div>
    </aside>
  );
}
