import React from 'react';

interface HeaderProps {
  deckCount: number;
  setsFoundCount: number;
  formattedTime: string;
}

export default function Header({
  deckCount,
  setsFoundCount,
  formattedTime
}: HeaderProps) {
  return (
    <header className="game-header glass-panel flex justify-between items-center px-8 py-4 flex-wrap gap-4 shadow-md w-full">
      {/* Logo */}
      <div className="logo text-3xl font-extrabold tracking-widest text-slate-800 select-none">
        <span
          className="text-neon-cyan mr-1"
          style={{ textShadow: '0 0 10px rgba(0, 136, 204, 0.25)' }}
        >
          SOLO
        </span>
        SET
      </div>

      {/* Stats Panel */}
      <div className="stats-panel flex gap-6 sm:gap-8">
        <div className="stat-box flex flex-col items-center min-w-[90px]">
          <span className="stat-label text-[11px] text-slate-500 font-semibold tracking-wider mb-1">
            DECK
          </span>
          <span id="deck-count" className="stat-value font-mono text-2xl font-bold text-slate-800">
            {deckCount}
          </span>
        </div>
        <div className="stat-box flex flex-col items-center min-w-[90px]">
          <span className="stat-label text-[11px] text-slate-500 font-semibold tracking-wider mb-1">
            SETS FOUND
          </span>
          <span id="sets-count" className="stat-value font-mono text-2xl font-bold text-slate-800">
            {setsFoundCount}
          </span>
        </div>
        <div className="stat-box flex flex-col items-center min-w-[90px]">
          <span className="stat-label text-[11px] text-slate-500 font-semibold tracking-wider mb-1">
            TIMER
          </span>
          <span id="game-timer" className="stat-value font-mono text-2xl font-bold text-slate-800">
            {formattedTime}
          </span>
        </div>
      </div>
    </header>
  );
}
