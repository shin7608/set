import { useState, useEffect, useRef, useCallback } from 'react';
import {
  CardType,
  generateDeck,
  shuffleDeck,
  checkIsSet,
  getSetsOnBoard
} from '../utils/gameLogic';

export interface MatchedSet {
  id: string;
  index: number;
  timestamp: string;
  cards: CardType[];
  positions: number[];
}

export interface ToastState {
  message: string;
  type: 'success' | 'error';
}

export function useSetGame() {
  const [deck, setDeck] = useState<CardType[]>([]);
  const [board, setBoard] = useState<(CardType | null)[]>(Array(15).fill(null));
  const [selected, setSelected] = useState<number[]>([]);
  const [matchedSetKeys, setMatchedSetKeys] = useState<Set<string>>(new Set());
  const [history, setHistory] = useState<MatchedSet[]>([]);
  const [secondsElapsed, setSecondsElapsed] = useState<number>(0);
  const [isAnswersOpen, setIsAnswersOpen] = useState<boolean>(false);
  const [hintIndices, setHintIndices] = useState<number[]>([]);
  
  // Card status for animations: 'success' | 'mismatch' | null per index
  const [cardStatuses, setCardStatuses] = useState<{ [key: number]: 'success' | 'mismatch' | null }>({});
  
  // Overlays
  const [isOverlayOpen, setIsOverlayOpen] = useState<boolean>(false);
  const [overlayTitle, setOverlayTitle] = useState<string>('');
  const [overlayDesc, setOverlayDesc] = useState<string>('');
  
  // Toast notifications
  const [toast, setToast] = useState<ToastState | null>(null);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const hintTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const toastTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const transitionTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Formatter for MM:SS
  const formatTime = useCallback((totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }, []);

  // Show a toast message briefly
  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setToast({ message, type });
    toastTimeoutRef.current = setTimeout(() => {
      setToast(null);
    }, 2000);
  }, []);

  const clearHints = useCallback(() => {
    if (hintTimeoutRef.current) {
      clearTimeout(hintTimeoutRef.current);
      hintTimeoutRef.current = null;
    }
    setHintIndices([]);
  }, []);

  // Timer controls
  const startTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setSecondsElapsed(0);
    timerRef.current = setInterval(() => {
      setSecondsElapsed((prev) => prev + 1);
    }, 1000);
  }, []);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // Regrouping or Shuffling when no sets are left
  const triggerRegroup = useCallback((currentDeck: CardType[], currentBoard: (CardType | null)[]) => {
    // Put current active cards back into deck
    const activeCards = currentBoard.filter((c): c is CardType => c !== null);
    const combinedDeck = [...currentDeck, ...activeCards];
    const shuffled = shuffleDeck(combinedDeck);

    setIsOverlayOpen(true);
    setOverlayTitle('NO SETS AVAILABLE');
    setOverlayDesc('Reshuffling board cards back into the deck...');

    transitionTimeoutRef.current = setTimeout(() => {
      const newBoard: (CardType | null)[] = [];
      const remainingDeck = [...shuffled];

      for (let i = 0; i < 15; i++) {
        newBoard.push(remainingDeck.pop() || null);
      }

      setBoard(newBoard);
      setDeck(remainingDeck);
      setSelected([]);
      setMatchedSetKeys(new Set());
      setIsOverlayOpen(false);

      // Verify the new board has sets, otherwise reshuffle recursively
      const sets = getSetsOnBoard(newBoard);
      if (sets.length === 0) {
        triggerRegroup(remainingDeck, newBoard);
      }
    }, 1500);
  }, []);

  // Start/Reset the game
  const resetGame = useCallback(() => {
    stopTimer();
    clearHints();
    setIsAnswersOpen(false);
    setIsOverlayOpen(false);
    setSelected([]);
    setMatchedSetKeys(new Set());
    setHistory([]);
    setCardStatuses({});
    if (transitionTimeoutRef.current) clearTimeout(transitionTimeoutRef.current);

    const freshDeck = generateDeck();
    const shuffled = shuffleDeck(freshDeck);

    const initialBoard: (CardType | null)[] = [];
    const remainingDeck = [...shuffled];
    
    for (let i = 0; i < 15; i++) {
      initialBoard.push(remainingDeck.pop() || null);
    }

    setBoard(initialBoard);
    setDeck(remainingDeck);

    // Ensure the board has sets from the beginning
    const sets = getSetsOnBoard(initialBoard);
    if (sets.length === 0) {
      triggerRegroup(remainingDeck, initialBoard);
    } else {
      startTimer();
    }
  }, [startTimer, clearHints, triggerRegroup, stopTimer]);

  // Handle auto transitioning to next round when all sets are found
  const startNextRound = useCallback((currentDeck: CardType[], currentBoard: (CardType | null)[]) => {
    const activeCards = currentBoard.filter((c): c is CardType => c !== null);
    const combinedDeck = [...currentDeck, ...activeCards];
    const shuffled = shuffleDeck(combinedDeck);

    setIsOverlayOpen(true);
    setOverlayTitle('ALL SETS FOUND! 🎉');
    setOverlayDesc('Great job! Shuffling cards for the next round...');

    transitionTimeoutRef.current = setTimeout(() => {
      const newBoard: (CardType | null)[] = [];
      const remainingDeck = [...shuffled];

      for (let i = 0; i < 15; i++) {
        newBoard.push(remainingDeck.pop() || null);
      }

      setBoard(newBoard);
      setDeck(remainingDeck);
      setSelected([]);
      setMatchedSetKeys(new Set());
      setIsOverlayOpen(false);

      // Verify sets exist
      const sets = getSetsOnBoard(newBoard);
      if (sets.length === 0) {
        triggerRegroup(remainingDeck, newBoard);
      }
    }, 2000);
  }, [triggerRegroup]);

  // Card click interaction
  const selectCard = useCallback((index: number) => {
    clearHints();

    const card = board[index];
    if (!card || isOverlayOpen) return;

    setSelected((prevSelected) => {
      const isAlreadySelected = prevSelected.includes(index);
      let newSelected: number[];

      if (isAlreadySelected) {
        newSelected = prevSelected.filter((idx) => idx !== index);
      } else {
        if (prevSelected.length < 3) {
          newSelected = [...prevSelected, index];
        } else {
          return prevSelected;
        }
      }

      // If we reach 3 cards, evaluate them
      if (newSelected.length === 3) {
        const [i, j, k] = newSelected;
        const c1 = board[i]!;
        const c2 = board[j]!;
        const c3 = board[k]!;

        const setKey = [c1.id, c2.id, c3.id].sort((a, b) => a - b).join('-');

        if (checkIsSet(c1, c2, c3)) {
          // Valid Set check
          if (matchedSetKeys.has(setKey)) {
            // Already found duplicate set
            setCardStatuses((prev) => ({ ...prev, [i]: 'mismatch', [j]: 'mismatch', [k]: 'mismatch' }));
            showToast('이미 찾은 세트입니다! ⚠️', 'error');

            setTimeout(() => {
              setCardStatuses((prev) => ({ ...prev, [i]: null, [j]: null, [k]: null }));
              setSelected([]);
            }, 550);
          } else {
            // New valid set found!
            setCardStatuses((prev) => ({ ...prev, [i]: 'success', [j]: 'success', [k]: 'success' }));
            showToast('세트를 찾았습니다! 🎉', 'success');

            const nextMatchedKeys = new Set(matchedSetKeys).add(setKey);
            setMatchedSetKeys(nextMatchedKeys);

            // Record history
            const newHistoryItem: MatchedSet = {
              id: setKey,
              index: history.length + 1,
              timestamp: formatTime(secondsElapsed),
              cards: [c1, c2, c3],
              positions: [i + 1, j + 1, k + 1]
            };
            setHistory((prev) => [newHistoryItem, ...prev]);

            setTimeout(() => {
              setCardStatuses((prev) => ({ ...prev, [i]: null, [j]: null, [k]: null }));
              setSelected([]);

              // Check if all sets on board have been found
              const totalSets = getSetsOnBoard(board);
              if (nextMatchedKeys.size === totalSets.length) {
                // All sets found, transition to next board
                startNextRound(deck, board);
              }
            }, 400);
          }
        } else {
          // Invalid Set
          setCardStatuses((prev) => ({ ...prev, [i]: 'mismatch', [j]: 'mismatch', [k]: 'mismatch' }));
          showToast('틀렸습니다! 세트가 아닙니다. ❌', 'error');

          setTimeout(() => {
            setCardStatuses((prev) => ({ ...prev, [i]: null, [j]: null, [k]: null }));
            setSelected([]);
          }, 550);
        }

        return prevSelected; // Let setTimeout reset selection state
      }

      return newSelected;
    });
  }, [board, matchedSetKeys, isOverlayOpen, history.length, secondsElapsed, formatTime, deck, startNextRound, showToast, clearHints]);

  // Give a hint (highlight 3 cards of an unfound set)
  const showHint = useCallback(() => {
    clearHints();

    const sets = getSetsOnBoard(board);
    // Filter out sets that have already been matched
    const unfoundSets = sets.filter((s) => {
      const [i, j, k] = s;
      const c1 = board[i]!;
      const c2 = board[j]!;
      const c3 = board[k]!;
      const setKey = [c1.id, c2.id, c3.id].sort((a, b) => a - b).join('-');
      return !matchedSetKeys.has(setKey);
    });

    if (unfoundSets.length > 0) {
      const targetSet = unfoundSets[0];
      // Highlight only the first card from the target set as a subtle hint
      setHintIndices([targetSet[0]]);

      hintTimeoutRef.current = setTimeout(() => {
        setHintIndices([]);
      }, 3000);
    } else {
      showToast('현재 화면에 찾을 수 있는 세트가 없습니다.', 'error');
    }
  }, [board, matchedSetKeys, clearHints, showToast]);

  // Clean up all timers on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (hintTimeoutRef.current) clearTimeout(hintTimeoutRef.current);
      if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
      if (transitionTimeoutRef.current) clearTimeout(transitionTimeoutRef.current);
    };
  }, []);

  return {
    board,
    deckCount: deck.length,
    selected,
    matchedSetKeys,
    setsFoundCount: matchedSetKeys.size,
    history,
    secondsElapsed,
    formattedTime: formatTime(secondsElapsed),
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
  };
}
