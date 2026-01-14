import type { Card, Rank, Suit } from '../types/game';

export const SUITS: Suit[] = ['hearts', 'diamonds', 'clubs', 'spades'];
export const RANKS: Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

export function createDeck(): Card[] {
  const cards: Card[] = [];
  let id = 0;

  // Create 2 standard decks
  for (let deckNum = 0; deckNum < 2; deckNum++) {
    for (const suit of SUITS) {
      for (const rank of RANKS) {
        cards.push({
          id: `${deckNum}-${suit}-${rank}-${id++}`,
          suit,
          rank,
          isJoker: false,
        });
      }
    }
  }

  // Add 4 jokers
  for (let i = 0; i < 4; i++) {
    cards.push({
      id: `joker-${i}-${id++}`,
      suit: 'joker',
      rank: 'joker',
      isJoker: true,
    });
  }

  return cards;
}

export function shuffleDeck(deck: Card[]): Card[] {
  const shuffled = [...deck];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function getCardValue(card: Card): number {
  if (card.isJoker) return 0; // Joker value is context-dependent
  
  switch (card.rank) {
    case 'A': return 11;
    case 'J':
    case 'Q':
    case 'K': return 10;
    default: return parseInt(card.rank);
  }
}

export function getCardDisplayName(card: Card): string {
  if (card.isJoker) return 'Joker';
  return `${card.rank}${getSuitSymbol(card.suit as Suit)}`;
}

export function getSuitSymbol(suit: Suit): string {
  switch (suit) {
    case 'hearts': return '♥';
    case 'diamonds': return '♦';
    case 'clubs': return '♣';
    case 'spades': return '♠';
  }
}

export function getSuitColor(suit: Suit | 'joker'): string {
  if (suit === 'joker') return 'purple';
  return suit === 'hearts' || suit === 'diamonds' ? 'red' : 'black';
}
