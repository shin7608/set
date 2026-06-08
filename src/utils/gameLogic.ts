export interface CardType {
  id: number;
  shape: number;   // 0: Oval, 1: Squiggle, 2: Diamond
  color: number;   // 0: Red, 1: Green, 2: Purple
  number: number;  // 0: 1 count, 1: 2 count, 2: 3 count
  shading: number; // 0: Solid, 1: Striped, 2: Open
}

// Vibrant neon colors matching the original HEX configuration
export const COLORS_HEX = {
  0: '#ff3366', // 0: Neon Red/Pink
  1: '#00e676', // 1: Neon Green
  2: '#b300ff'  // 2: Neon Purple
};

/**
 * Generates a full Set deck of 81 unique cards.
 */
export function generateDeck(): CardType[] {
  const newDeck: CardType[] = [];
  let id = 0;
  for (let shape = 0; shape < 3; shape++) {
    for (let color = 0; color < 3; color++) {
      for (let number = 0; number < 3; number++) {
        for (let shading = 0; shading < 3; shading++) {
          newDeck.push({ id: id++, shape, color, number, shading });
        }
      }
    }
  }
  return newDeck;
}

/**
 * Fisher-Yates shuffle algorithm.
 */
export function shuffleDeck(array: CardType[]): CardType[] {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

/**
 * Validates whether three selected cards form a valid Set.
 * A Set is formed when for each of the 4 attributes, the values are either
 * all the same or all different (meaning the sum is divisible by 3).
 */
export function checkIsSet(
  c1: CardType | null | undefined,
  c2: CardType | null | undefined,
  c3: CardType | null | undefined
): boolean {
  if (!c1 || !c2 || !c3) return false;

  const shapeSet = (c1.shape + c2.shape + c3.shape) % 3 === 0;
  const colorSet = (c1.color + c2.color + c3.color) % 3 === 0;
  const numberSet = (c1.number + c2.number + c3.number) % 3 === 0;
  const shadingSet = (c1.shading + c2.shading + c3.shading) % 3 === 0;

  return shapeSet && colorSet && numberSet && shadingSet;
}

/**
 * Finds all combinations of 3 cards on the board that form a valid Set.
 * Returns an array of triplets representing board indices (e.g. [[0, 3, 14], [2, 5, 8]]).
 */
export function getSetsOnBoard(board: (CardType | null)[]): number[][] {
  const sets: number[][] = [];
  const len = board.length;
  for (let i = 0; i < len; i++) {
    if (!board[i]) continue;
    for (let j = i + 1; j < len; j++) {
      if (!board[j]) continue;
      for (let k = j + 1; k < len; k++) {
        if (!board[k]) continue;
        if (checkIsSet(board[i], board[j], board[k])) {
          sets.push([i, j, k]);
        }
      }
    }
  }
  return sets;
}
