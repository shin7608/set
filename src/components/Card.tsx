import React from 'react';
import { CardType, COLORS_HEX } from '../utils/gameLogic';

interface CardProps {
  card: CardType | null;
  index: number;
  isSelected: boolean;
  isHinted: boolean;
  status: 'success' | 'mismatch' | null;
  onClick: () => void;
}

export default function Card({
  card,
  index,
  isSelected,
  isHinted,
  status,
  onClick
}: CardProps) {
  if (!card) {
    // Empty slot rendering
    return (
      <div
        id={`card-slot-${index}`}
        className="relative flex flex-col justify-center items-center rounded-xl border border-dashed border-slate-200/40 bg-slate-900/5 h-full min-h-[120px] transition-all duration-300 pointer-events-none"
      >
        <span className="absolute bottom-2 left-1/2 transform -translate-x-1/2 font-mono text-xs text-slate-400 font-bold bg-slate-200/20 px-1.5 py-0.5 rounded">
          #{index + 1}
        </span>
      </div>
    );
  }

  const colorHex = COLORS_HEX[card.color as keyof typeof COLORS_HEX];

  // Configure SVG shading properties
  let fillValue = 'none';
  let strokeValue = colorHex;
  let strokeWidth = '2.5';

  if (card.shading === 0) {
    // Solid fill
    fillValue = colorHex;
    strokeWidth = '0';
  } else if (card.shading === 1) {
    // Striped pattern fill
    fillValue = `url(#stripes-${card.color})`;
    strokeWidth = '1.8';
  }

  // Helper to render card shape
  const renderShape = (key: number) => {
    const commonProps = {
      fill: fillValue,
      stroke: strokeValue,
      strokeWidth: strokeWidth,
    };

    return (
      <svg
        key={key}
        viewBox="0 0 100 38"
        className="w-4/5 max-w-[120px] max-h-[42px] filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.15)]"
      >
        {card.shape === 0 ? (
          // Oval
          <rect x="4" y="4" width="92" height="30" rx="15" ry="15" {...commonProps} />
        ) : card.shape === 1 ? (
          // Squiggle
          <path
            d="M 20 8 C 32 1, 42 14, 58 10 C 72 6, 82 17, 88 26 C 92 32, 85 35, 75 31 C 60 25, 50 35, 36 31 C 22 27, 12 31, 8 22 C 5 13, 11 15, 20 8 Z"
            {...commonProps}
          />
        ) : (
          // Diamond
          <polygon points="50,4 94,19 50,34 6,19" {...commonProps} />
        )}
      </svg>
    );
  };

  // Build card class list dynamically based on states
  let cardClasses = 'relative flex flex-col justify-center items-center gap-3 bg-white/65 border border-black/8 rounded-xl select-none transition-all duration-300 cursor-pointer ';

  // Apply deal-card animation delay
  const animationDelay = `${(index % 5) * 50}ms`;

  if (status === 'success') {
    cardClasses += 'animate-success-pulse';
  } else if (status === 'mismatch') {
    cardClasses += 'animate-shake';
  } else if (isHinted) {
    cardClasses += 'animate-pulseBorder border-neon-green shadow-[0_0_20px_rgba(16,185,129,0.25)]';
  } else if (isSelected) {
    cardClasses += 'ring-2 ring-sky-500 shadow-[0_0_12px_rgba(0,136,204,0.25)] bg-sky-500/5 -translate-y-0.5 scale-[1.01]';
  } else {
    cardClasses += 'hover:-translate-y-1 hover:scale-[1.02] hover:bg-white/90 shadow-sm hover:border-black/18 hover:shadow-[0_8px_20px_rgba(0,0,0,0.08)]';
  }

  // Animation deal-card on initial build
  cardClasses += ' animate-deal-card';

  const shapesCount = card.number + 1;

  return (
    <div
      id={`card-${index}`}
      onClick={onClick}
      className={cardClasses}
      style={{
        animationDelay,
        padding: '16px 16px 36px 16px',
        minHeight: '120px'
      }}
    >
      {/* Shapes Rendering */}
      {Array.from({ length: shapesCount }).map((_, i) => renderShape(i))}

      {/* Card Position Indicator */}
      <span className="absolute bottom-2 left-1/2 transform -translate-x-1/2 font-mono text-sm text-slate-500 font-extrabold bg-black/4 px-1.5 py-0.5 rounded">
        #{index + 1}
      </span>
    </div>
  );
}
