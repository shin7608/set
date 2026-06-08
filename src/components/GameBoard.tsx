import React from 'react';
import Card from './Card';
import { CardType } from '../utils/gameLogic';

interface GameBoardProps {
  board: (CardType | null)[];
  selected: number[];
  hintIndices: number[];
  cardStatuses: { [key: number]: 'success' | 'mismatch' | null };
  isOverlayOpen: boolean;
  overlayTitle: string;
  overlayDesc: string;
  onCardClick: (index: number) => void;
}

export default function GameBoard({
  board,
  selected,
  hintIndices,
  cardStatuses,
  isOverlayOpen,
  overlayTitle,
  overlayDesc,
  onCardClick
}: GameBoardProps) {
  return (
    <section className="board-section glass-panel flex-[2] flex flex-col relative p-6 min-h-0 min-w-[320px] shadow-2xl">
      {/* 15 Card Grid */}
      <div id="card-grid" className="grid grid-cols-3 md:grid-cols-5 gap-4 w-full h-full">
        {board.map((card, index) => (
          <Card
            key={card ? card.id : `empty-${index}`}
            card={card}
            index={index}
            isSelected={selected.includes(index)}
            isHinted={hintIndices.includes(index)}
            status={cardStatuses[index] || null}
            onClick={() => onCardClick(index)}
          />
        ))}
      </div>

      {/* Message Overlay (e.g. shuffling or game over) */}
      <div
        id="board-overlay"
        className={`absolute inset-0 bg-white/95 backdrop-blur-md rounded-[20px] flex justify-center items-center z-10 transition-opacity duration-300 ${
          isOverlayOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        {isOverlayOpen && (
          <div className="overlay-content text-center animate-pop-in">
            <h2
              id="overlay-title"
              className="text-4xl font-extrabold tracking-widest text-neon-cyan mb-2"
              style={{ textShadow: '0 0 15px rgba(0, 136, 204, 0.25)' }}
              dangerouslySetInnerHTML={{ __html: overlayTitle }}
            />
            <p
              id="overlay-desc"
              className="text-slate-600 text-lg"
              dangerouslySetInnerHTML={{ __html: overlayDesc }}
            />
          </div>
        )}
      </div>
    </section>
  );
}
