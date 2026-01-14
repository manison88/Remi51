import { describe, it, expect } from 'vitest';
import { isValidSet, isValidRun, isValidMeld, canOpen } from '../utils/meldValidator';
import type { Card, Meld } from '../types/game';

describe('Meld Validator', () => {
  describe('Sets', () => {
    it('should validate a valid set of 3 cards', () => {
      const cards: Card[] = [
        { id: '1', suit: 'hearts', rank: '5', isJoker: false },
        { id: '2', suit: 'diamonds', rank: '5', isJoker: false },
        { id: '3', suit: 'clubs', rank: '5', isJoker: false },
      ];
      expect(isValidSet(cards)).toBe(true);
    });

    it('should validate a set with a joker', () => {
      const cards: Card[] = [
        { id: '1', suit: 'hearts', rank: '5', isJoker: false },
        { id: '2', suit: 'diamonds', rank: '5', isJoker: false },
        { id: '3', suit: 'joker', rank: 'joker', isJoker: true },
      ];
      expect(isValidSet(cards)).toBe(true);
    });

    it('should reject a set with less than 3 cards', () => {
      const cards: Card[] = [
        { id: '1', suit: 'hearts', rank: '5', isJoker: false },
        { id: '2', suit: 'diamonds', rank: '5', isJoker: false },
      ];
      expect(isValidSet(cards)).toBe(false);
    });

    it('should reject a set with different ranks', () => {
      const cards: Card[] = [
        { id: '1', suit: 'hearts', rank: '5', isJoker: false },
        { id: '2', suit: 'diamonds', rank: '6', isJoker: false },
        { id: '3', suit: 'clubs', rank: '7', isJoker: false },
      ];
      expect(isValidSet(cards)).toBe(false);
    });

    it('should reject a set with duplicate suits', () => {
      const cards: Card[] = [
        { id: '1', suit: 'hearts', rank: '5', isJoker: false },
        { id: '2', suit: 'hearts', rank: '5', isJoker: false },
        { id: '3', suit: 'clubs', rank: '5', isJoker: false },
      ];
      expect(isValidSet(cards)).toBe(false);
    });
  });

  describe('Runs', () => {
    it('should validate a valid run of 3 cards', () => {
      const cards: Card[] = [
        { id: '1', suit: 'hearts', rank: '5', isJoker: false },
        { id: '2', suit: 'hearts', rank: '6', isJoker: false },
        { id: '3', suit: 'hearts', rank: '7', isJoker: false },
      ];
      expect(isValidRun(cards)).toBe(true);
    });

    it('should validate a run with a joker', () => {
      const cards: Card[] = [
        { id: '1', suit: 'hearts', rank: '5', isJoker: false },
        { id: '2', suit: 'joker', rank: 'joker', isJoker: true },
        { id: '3', suit: 'hearts', rank: '7', isJoker: false },
      ];
      expect(isValidRun(cards)).toBe(true);
    });

    it('should reject a run with different suits', () => {
      const cards: Card[] = [
        { id: '1', suit: 'hearts', rank: '5', isJoker: false },
        { id: '2', suit: 'diamonds', rank: '6', isJoker: false },
        { id: '3', suit: 'hearts', rank: '7', isJoker: false },
      ];
      expect(isValidRun(cards)).toBe(false);
    });

    it('should reject a non-consecutive run', () => {
      const cards: Card[] = [
        { id: '1', suit: 'hearts', rank: '5', isJoker: false },
        { id: '2', suit: 'hearts', rank: '7', isJoker: false },
        { id: '3', suit: 'hearts', rank: '9', isJoker: false },
      ];
      expect(isValidRun(cards)).toBe(false);
    });

    it('should validate ace-high run', () => {
      const cards: Card[] = [
        { id: '1', suit: 'hearts', rank: 'J', isJoker: false },
        { id: '2', suit: 'hearts', rank: 'Q', isJoker: false },
        { id: '3', suit: 'hearts', rank: 'K', isJoker: false },
      ];
      expect(isValidRun(cards)).toBe(true);
    });
  });

  describe('Opening', () => {
    it('should allow opening with 51+ points', () => {
      const melds: Meld[] = [
        {
          id: 'm1',
          type: 'set',
          cards: [
            { id: '1', suit: 'hearts', rank: 'K', isJoker: false },
            { id: '2', suit: 'diamonds', rank: 'K', isJoker: false },
            { id: '3', suit: 'clubs', rank: 'K', isJoker: false },
          ],
        },
        {
          id: 'm2',
          type: 'run',
          cards: [
            { id: '4', suit: 'hearts', rank: '8', isJoker: false },
            { id: '5', suit: 'hearts', rank: '9', isJoker: false },
            { id: '6', suit: 'hearts', rank: '10', isJoker: false },
          ],
        },
      ];
      const result = canOpen(melds, 2);
      expect(result.valid).toBe(true);
    });

    it('should reject opening in first round', () => {
      const melds: Meld[] = [
        {
          id: 'm1',
          type: 'set',
          cards: [
            { id: '1', suit: 'hearts', rank: 'K', isJoker: false },
            { id: '2', suit: 'diamonds', rank: 'K', isJoker: false },
            { id: '3', suit: 'clubs', rank: 'K', isJoker: false },
          ],
        },
      ];
      const result = canOpen(melds, 1);
      expect(result.valid).toBe(false);
    });

    it('should reject opening with more than 1 joker per meld', () => {
      const melds: Meld[] = [
        {
          id: 'm1',
          type: 'set',
          cards: [
            { id: '1', suit: 'hearts', rank: 'K', isJoker: false },
            { id: '2', suit: 'joker', rank: 'joker', isJoker: true },
            { id: '3', suit: 'joker', rank: 'joker', isJoker: true },
          ],
        },
      ];
      const result = canOpen(melds, 2);
      expect(result.valid).toBe(false);
    });

    it('should reject opening with less than 51 points', () => {
      const melds: Meld[] = [
        {
          id: 'm1',
          type: 'set',
          cards: [
            { id: '1', suit: 'hearts', rank: '5', isJoker: false },
            { id: '2', suit: 'diamonds', rank: '5', isJoker: false },
            { id: '3', suit: 'clubs', rank: '5', isJoker: false },
          ],
        },
      ];
      const result = canOpen(melds, 2);
      expect(result.valid).toBe(false);
    });
  });

  describe('General Meld Validation', () => {
    it('should validate melds correctly', () => {
      const validSet: Card[] = [
        { id: '1', suit: 'hearts', rank: '5', isJoker: false },
        { id: '2', suit: 'diamonds', rank: '5', isJoker: false },
        { id: '3', suit: 'clubs', rank: '5', isJoker: false },
      ];

      const validRun: Card[] = [
        { id: '4', suit: 'hearts', rank: '5', isJoker: false },
        { id: '5', suit: 'hearts', rank: '6', isJoker: false },
        { id: '6', suit: 'hearts', rank: '7', isJoker: false },
      ];

      expect(isValidMeld(validSet)).toBe(true);
      expect(isValidMeld(validRun)).toBe(true);
    });
  });
});
