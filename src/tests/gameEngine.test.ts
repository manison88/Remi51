import { describe, it, expect } from 'vitest';
import { createInitialGameState, drawCard, discardCard, createMeld } from '../utils/gameEngine';
import type { Card } from '../types/game';

describe('Game Engine', () => {
  it('should create initial game state with 2 players', () => {
    const state = createInitialGameState('normal');
    expect(state.players.length).toBe(2);
    expect(state.players[0].isAI).toBe(false);
    expect(state.players[1].isAI).toBe(true);
  });

  it('should deal 15 cards to player and 14 to AI', () => {
    const state = createInitialGameState('normal');
    expect(state.players[0].hand.length).toBe(15);
    expect(state.players[1].hand.length).toBe(14);
  });

  it('should start at round 1', () => {
    const state = createInitialGameState('normal');
    expect(state.roundNumber).toBe(1);
  });

  it('should allow drawing from deck', () => {
    const state = createInitialGameState('normal');
    const initialHandSize = state.players[0].hand.length;
    const { newState } = drawCard(state, false);
    expect(newState.players[0].hand.length).toBe(initialHandSize + 1);
  });

  it('should allow discarding a card', () => {
    const state = createInitialGameState('normal');
    const { newState: stateAfterDraw } = drawCard(state, false);
    const cardToDiscard = stateAfterDraw.players[0].hand[0];
    const { newState, success } = discardCard(stateAfterDraw, cardToDiscard.id);
    
    expect(success).toBe(true);
    expect(newState.discardPile.length).toBe(1);
    expect(newState.discardPile[0].id).toBe(cardToDiscard.id);
  });

  it('should prevent opening in round 1', () => {
    const state = createInitialGameState('normal');
    
    // Manually create a valid meld in player's hand
    const cards: Card[] = [
      { id: '1', suit: 'hearts', rank: 'K', isJoker: false },
      { id: '2', suit: 'diamonds', rank: 'K', isJoker: false },
      { id: '3', suit: 'clubs', rank: 'K', isJoker: false },
    ];
    
    // Replace some of player's cards with our test cards
    state.players[0].hand = [...cards, ...state.players[0].hand.slice(3)];
    
    const result = createMeld(state, ['1', '2', '3']);
    expect(result.success).toBe(false);
    expect(result.error).toContain('first round');
  });

  it('should not allow discarding joker unless last card', () => {
    const state = createInitialGameState('normal');
    
    // Add a joker to player's hand
    const joker: Card = { id: 'j1', suit: 'joker', rank: 'joker', isJoker: true };
    state.players[0].hand = [joker, ...state.players[0].hand];
    
    const result = discardCard(state, joker.id);
    expect(result.success).toBe(false);
    expect(result.error).toContain('joker');
  });

  it('should allow discarding joker when it is the last card', () => {
    const state = createInitialGameState('normal');
    
    // Set player to have only a joker
    const joker: Card = { id: 'j1', suit: 'joker', rank: 'joker', isJoker: true };
    state.players[0].hand = [joker];
    state.players[0].hasOpened = true;
    
    const result = discardCard(state, joker.id);
    expect(result.success).toBe(true);
  });

  it('should switch to next player after discard', () => {
    const state = createInitialGameState('normal');
    expect(state.currentPlayerIndex).toBe(0);
    
    const { newState: stateAfterDraw } = drawCard(state, false);
    const cardToDiscard = stateAfterDraw.players[0].hand[0];
    const { newState } = discardCard(stateAfterDraw, cardToDiscard.id);
    
    expect(newState.currentPlayerIndex).toBe(1);
  });
});
