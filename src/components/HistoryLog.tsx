import React from 'react';
import { CardType, COLORS_HEX } from '../utils/gameLogic';
import { MatchedSet } from '../hooks/useSetGame';

interface HistoryLogProps {
  history: MatchedSet[];
}

export default function HistoryLog({ history }: HistoryLogProps) {
  // Render a mini preview card (always renders exactly 1 shape for clean sidebar layout)
  const renderMiniCardShape = (card: CardType) => {
    const colorHex = COLORS_HEX[card.color as keyof typeof COLORS_HEX];
    let fillValue = 'none';
    let strokeValue = colorHex;
    let strokeWidth = '2.5';

    if (card.shading === 0) {
      fillValue = colorHex;
      strokeWidth = '0';
    } else if (card.shading === 1) {
      fillValue = `url(#stripes-${card.color})`;
      strokeWidth = '1.8';
    }

    const commonProps = {
      fill: fillValue,
      stroke: strokeValue,
      strokeWidth: strokeWidth,
    };

    return (
      <svg
        viewBox="0 0 100 38"
        className="max-h-[22px] max-w-full"
      >
        {card.shape === 0 ? (
          <rect x="4" y="4" width="92" height="30" rx="15" ry="15" {...commonProps} />
        ) : card.shape === 1 ? (
          <path
            d="M 20 8 C 32 1, 42 14, 58 10 C 72 6, 82 17, 88 26 C 92 32, 85 35, 75 31 C 60 25, 50 35, 36 31 C 22 27, 12 31, 8 22 C 5 13, 11 15, 20 8 Z"
            {...commonProps}
          />
        ) : (
          <polygon points="50,4 94,19 50,34 6,19" {...commonProps} />
        )}
      </svg>
    );
  };

  return (
    <div className="history-panel flex-1 flex flex-col min-h-[200px] lg:min-h-0">
      <h3 className="panel-title text-sm font-bold tracking-wider text-slate-800 flex justify-between items-center border-b border-slate-200/50 pb-3 mb-4">
        <span>MATCHED SETS</span>
        <span
          id="history-badge"
          className="badge bg-slate-800/5 text-neon-cyan font-mono text-xs px-2.5 py-0.5 rounded-full border border-sky-500/20 shadow-sm"
        >
          {history.length}
        </span>
      </h3>

      <div
        id="history-list"
        className="history-list flex-1 overflow-y-auto pr-1 flex flex-col gap-3 scrollbar-custom"
      >
        {history.length === 0 ? (
          <div className="empty-history-message my-auto text-center text-slate-400 text-sm leading-relaxed">
            세트를 완성하면<br />여기에 표시됩니다.
          </div>
        ) : (
          history.map((item) => (
            <div
              key={item.id}
              className="matched-set-item bg-slate-900/[0.02] border border-slate-900/[0.06] rounded-xl p-3 flex flex-col gap-2 animate-slide-in shadow-[0_2px_4px_rgba(0,0,0,0.01)]"
            >
              {/* Item Header */}
              <div className="set-header flex justify-between items-center text-xs font-semibold text-neon-green">
                <span>SET #{item.index}</span>
                <span className="set-time text-slate-400 font-mono">{item.timestamp}</span>
              </div>

              {/* Cards Miniature Previews */}
              <div className="set-cards-preview flex gap-1.5 justify-between">
                {item.cards.map((card, idx) => (
                  <div
                    key={idx}
                    className="mini-card-preview flex-1 bg-white/90 border border-slate-900/[0.06] rounded-md py-1 px-1.5 flex justify-center items-center h-9"
                  >
                    {renderMiniCardShape(card)}
                  </div>
                ))}
              </div>

              {/* Positions indicator */}
              <div className="set-index-log font-mono text-[10px] text-slate-500 text-right mt-1">
                위치: [{item.positions.join(', ')}]
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
