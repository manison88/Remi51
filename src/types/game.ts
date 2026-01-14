export type Suit = 'hearts' | 'diamonds' | 'clubs' | 'spades';
export type Rank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';

export interface Card {
  id: string;
  suit: Suit | 'joker';
  rank: Rank | 'joker';
  isJoker: boolean;
}

export type MeldType = 'set' | 'run';

export interface Meld {
  id: string;
  type: MeldType;
  cards: Card[];
}

export type Difficulty = 'easy' | 'normal' | 'hard';

export interface Player {
  id: string;
  name: string;
  hand: Card[];
  melds: Meld[];
  hasOpened: boolean;
  isAI: boolean;
}

export interface GameState {
  deck: Card[];
  discardPile: Card[];
  players: Player[];
  currentPlayerIndex: number;
  roundNumber: number;
  gameOver: boolean;
  winner: string | null;
  lastAction: string;
  difficulty: Difficulty;
}

export interface GameAction {
  type: 'draw' | 'discard' | 'meld' | 'addToMeld' | 'replaceJoker';
  payload?: unknown;
}
