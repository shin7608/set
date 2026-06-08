import React, { useRef, useEffect } from 'react';
import { CardType, COLORS_HEX } from '../utils/gameLogic';

interface AnswersModalProps {
  isOpen: boolean;
  onClose: () => void;
  sets: number[][]; // Board indices representing sets
  board: (CardType | null)[];
}

export default function AnswersModal({
  isOpen,
  onClose,
  sets,
  board
}: AnswersModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);

  // Close modal on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === modalRef.current) {
      onClose();
    }
  };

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
    <div
      ref={modalRef}
      onClick={handleBackdropClick}
      className="answers-modal fixed inset-0 w-screen h-screen bg-black/40 backdrop-blur-[10px] flex justify-center items-center z-[10000] transition-opacity duration-300"
    >
      <div className="modal-content glass-panel w-[90%] max-w-[500px] max-h-[80vh] p-6 flex flex-col gap-4 shadow-2xl animate-pop-in bg-white/85">
        {/* Modal Header */}
        <div className="modal-header flex justify-between items-center border-b border-black/8 pb-3">
          <h3 className="text-lg font-extrabold text-slate-800 tracking-wide">
            조합 가능한 모든 세트
          </h3>
          <button
            onClick={onClose}
            className="btn-close text-2xl font-light text-slate-500 hover:text-neon-magenta cursor-pointer transition-colors duration-200"
          >
            &times;
          </button>
        </div>

        {/* Scrollable Answers List */}
        <div className="answers-list flex-1 overflow-y-auto pr-1 flex flex-col gap-4 scrollbar-custom">
          {sets.length === 0 ? (
            <div className="empty-history-message my-auto text-center text-slate-400 text-sm py-8">
              현재 카드 구성에서 조합할 수 있는 세트가 없습니다.
            </div>
          ) : (
            sets.map((setTriplet, index) => {
              const [i, j, k] = setTriplet;
              const c1 = board[i]!;
              const c2 = board[j]!;
              const c3 = board[k]!;

              return (
                <div
                  key={`${c1.id}-${c2.id}-${c3.id}`}
                  className="answer-set-item bg-slate-900/[0.02] border border-slate-900/[0.06] rounded-xl p-3 flex flex-col gap-2 shadow-[0_2px_4px_rgba(0,0,0,0.01)]"
                >
                  {/* Item Header */}
                  <div className="answer-set-title text-xs font-bold text-neon-cyan">
                    SET #{index + 1} (위치: [{i + 1}, {j + 1}, {k + 1}])
                  </div>

                  {/* SVG Previews */}
                  <div className="set-cards-preview flex gap-1.5 justify-between">
                    {[c1, c2, c3].map((card, idx) => (
                      <div
                        key={idx}
                        className="mini-card-preview flex-1 bg-white/90 border border-slate-900/[0.06] rounded-md py-1 px-1.5 flex justify-center items-center h-9"
                      >
                        {renderMiniCardShape(card)}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
