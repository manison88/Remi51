import { describe, it, expect } from 'vitest';
import { createDeck, shuffleDeck, getCardValue } from '../utils/deck';

describe('Deck Utils', () => {
  it('should create a deck with 108 cards (2 decks + 4 jokers)', () => {
    const deck = createDeck();
    expect(deck.length).toBe(108);
  });

  it('should have 4 jokers in the deck', () => {
    const deck = createDeck();
    const jokers = deck.filter(card => card.isJoker);
    expect(jokers.length).toBe(4);
  });

  it('should shuffle the deck', () => {
    const deck1 = createDeck();
    const deck2 = shuffleDeck([...deck1]);
    
    // Shuffled deck should have same length
    expect(deck2.length).toBe(deck1.length);
    
    // Shuffled deck should (very likely) have different order
    const sameOrder = deck1.every((card, i) => card.id === deck2[i].id);
    expect(sameOrder).toBe(false);
  });

  it('should get correct card values', () => {
    const aceCard = { id: '1', suit: 'hearts' as const, rank: 'A' as const, isJoker: false };
    const kingCard = { id: '2', suit: 'hearts' as const, rank: 'K' as const, isJoker: false };
    const fiveCard = { id: '3', suit: 'hearts' as const, rank: '5' as const, isJoker: false };

    expect(getCardValue(aceCard)).toBe(11);
    expect(getCardValue(kingCard)).toBe(10);
    expect(getCardValue(fiveCard)).toBe(5);
  });
});
