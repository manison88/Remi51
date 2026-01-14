import type { Card, Meld, Rank } from '../types/game';
import { getCardValue, RANKS } from './deck';

export function isValidSet(cards: Card[]): boolean {
  if (cards.length < 3) return false;

  // Get non-joker cards
  const nonJokers = cards.filter(c => !c.isJoker);
  
  if (nonJokers.length === 0) return false;

  // All non-joker cards must have the same rank
  const rank = nonJokers[0].rank;
  const allSameRank = nonJokers.every(c => c.rank === rank);
  
  if (!allSameRank) return false;

  // Check that we don't have duplicate suits (except with jokers filling in)
  const suits = nonJokers.map(c => c.suit);
  const uniqueSuits = new Set(suits);
  
  return suits.length === uniqueSuits.size;
}

export function isValidRun(cards: Card[]): boolean {
  if (cards.length < 3) return false;

  const nonJokers = cards.filter(c => !c.isJoker);
  
  if (nonJokers.length === 0) return false;

  // All non-joker cards must be the same suit
  const suit = nonJokers[0].suit;
  if (suit === 'joker') return false;
  
  const allSameSuit = nonJokers.every(c => c.suit === suit);
  if (!allSameSuit) return false;

  // Get rank indices
  const rankIndices = nonJokers.map(c => RANKS.indexOf(c.rank as Rank));
  rankIndices.sort((a, b) => a - b);

  // Check if cards form a consecutive sequence, allowing for jokers
  const jokerCount = cards.length - nonJokers.length;
  let jokersUsed = 0;

  for (let i = 1; i < rankIndices.length; i++) {
    const gap = rankIndices[i] - rankIndices[i - 1] - 1;
    
    if (gap < 0) return false; // Duplicate ranks
    if (gap > 0) {
      if (jokersUsed + gap > jokerCount) return false;
      jokersUsed += gap;
    }
  }

  // Check for jokers at the beginning or end
  const remainingJokers = jokerCount - jokersUsed;
  return remainingJokers >= 0;
}

export function isValidMeld(cards: Card[]): boolean {
  if (cards.length < 3) return false;
  return isValidSet(cards) || isValidRun(cards);
}

export function getMeldType(cards: Card[]): 'set' | 'run' | null {
  if (isValidSet(cards)) return 'set';
  if (isValidRun(cards)) return 'run';
  return null;
}

export function calculateMeldValue(cards: Card[]): number {
  return cards.reduce((sum, card) => {
    if (card.isJoker) {
      // Joker takes the value of the card it replaces
      // For now, we'll assign it a value based on context
      // In a proper meld, it should be calculated based on the missing card
      return sum + 10; // Default value
    }
    return sum + getCardValue(card);
  }, 0);
}

export function countJokersInMelds(melds: Meld[]): number {
  return melds.reduce((count, meld) => {
    return count + meld.cards.filter(c => c.isJoker).length;
  }, 0);
}

export function canOpen(melds: Meld[], roundNumber: number): { valid: boolean; reason: string } {
  // Cannot open in first round
  if (roundNumber === 1) {
    return { valid: false, reason: 'Cannot open in first round' };
  }

  // Check max 1 joker per meld when opening
  for (const meld of melds) {
    const jokerCount = meld.cards.filter(c => c.isJoker).length;
    if (jokerCount > 1) {
      return { valid: false, reason: 'Maximum 1 joker per meld when opening' };
    }
  }

  // Calculate total value
  const totalValue = melds.reduce((sum, meld) => sum + calculateMeldValue(meld.cards), 0);

  if (totalValue < 51) {
    return { valid: false, reason: `Need at least 51 points (current: ${totalValue})` };
  }

  return { valid: true, reason: 'Valid opening' };
}

export function canAddToMeld(meld: Meld, card: Card): boolean {
  const testCards = [...meld.cards, card];
  return isValidMeld(testCards);
}

export function canReplaceJoker(meld: Meld, jokerIndex: number, replacementCard: Card): boolean {
  if (jokerIndex < 0 || jokerIndex >= meld.cards.length) return false;
  if (!meld.cards[jokerIndex].isJoker) return false;

  const testCards = [...meld.cards];
  testCards[jokerIndex] = replacementCard;

  return isValidMeld(testCards);
}

export function canDiscardJoker(hand: Card[], jokerCard: Card): boolean {
  // Joker can only be discarded if it's the last card in hand
  if (!jokerCard.isJoker) return true;
  return hand.length === 1;
}
