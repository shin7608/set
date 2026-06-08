"use client";

import React, { useEffect, useState } from 'react';
import Header from '../components/Header';
import GameBoard from '../components/GameBoard';
import Sidebar from '../components/Sidebar';
import AnswersModal from '../components/AnswersModal';
import Toast from '../components/Toast';
import { useSetGame } from '../hooks/useSetGame';
import { getSetsOnBoard } from '../utils/gameLogic';

export default function GamePage() {
  const {
    board,
    deckCount,
    selected,
    matchedSetKeys,
    setsFoundCount,
    history,
    formattedTime,
    isAnswersOpen,
    setIsAnswersOpen,
    hintIndices,
    cardStatuses,
    toast,
    isOverlayOpen,
    overlayTitle,
    overlayDesc,
    selectCard,
    showHint,
    resetGame
  } = useSetGame();

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    resetGame();
  }, [resetGame]);

  if (!mounted) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <div className="w-10 h-10 border-4 border-sky-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 font-sans text-sm text-slate-500">Loading game board...</p>
      </div>
    );
  }

  // Get current physical sets on the board
  const allSets = getSetsOnBoard(board);

  return (
    <div className="game-wrapper w-full max-w-[1400px] p-6 z-10 flex flex-col gap-6 h-screen max-h-[900px] relative select-none">
      {/* Background Dots Overlay */}
      <div className="stars-overlay" />

      {/* Game Header with Stats */}
      <Header
        deckCount={deckCount}
        setsFoundCount={setsFoundCount}
        formattedTime={formattedTime}
      />

      {/* Main Gameplay Screen Grid */}
      <main className="game-main flex flex-col lg:flex-row gap-6 flex-1 min-h-0">
        {/* Left Side: Game Card Board */}
        <GameBoard
          board={board}
          selected={selected}
          hintIndices={hintIndices}
          cardStatuses={cardStatuses}
          isOverlayOpen={isOverlayOpen}
          overlayTitle={overlayTitle}
          overlayDesc={overlayDesc}
          onCardClick={selectCard}
        />

        {/* Right Side: Sidebar Logger & Controls */}
        <Sidebar
          history={history}
          onHintClick={showHint}
          onAnswersClick={() => setIsAnswersOpen(true)}
          onResetClick={resetGame}
        />
      </main>

      {/* Answers Popup Modal */}
      <AnswersModal
        isOpen={isAnswersOpen}
        onClose={() => setIsAnswersOpen(false)}
        sets={allSets}
        board={board}
      />

      {/* Dynamic Toast Feedback Overlay */}
      {toast && (
        <div className="fixed top-6 left-1/2 transform -translate-x-1/2 z-[9999] pointer-events-none">
          <Toast message={toast.message} type={toast.type} />
        </div>
      )}
    </div>
  );
}
