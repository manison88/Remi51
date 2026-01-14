import type { GameState, Card, Difficulty } from '../types/game';
import { isValidMeld, canAddToMeld } from '../utils/meldValidator';
import { drawCard, discardCard, createMeld, addToMeld } from '../utils/gameEngine';

export class AIPlayer {
  private difficulty: Difficulty;

  constructor(difficulty: Difficulty) {
    this.difficulty = difficulty;
  }

  public async playTurn(state: GameState): Promise<GameState> {
    let currentState = state;

    // Phase 1: Draw a card
    const drawAction = this.decideDrawAction(currentState);
    const { newState: stateAfterDraw } = drawCard(currentState, drawAction.fromDiscard);
    currentState = stateAfterDraw;

    // Small delay for realism
    await this.delay(500);

    // Phase 2: Try to make melds or add to existing melds
    if (this.shouldTryMelding(currentState)) {
      currentState = this.tryMelding(currentState);
      await this.delay(300);
      currentState = this.tryAddingToMelds(currentState);
    }

    // Phase 3: Discard a card
    await this.delay(500);
    const cardToDiscard = this.chooseCardToDiscard(currentState);
    const { newState: finalState } = discardCard(currentState, cardToDiscard.id);

    return finalState;
  }

  private decideDrawAction(state: GameState): { fromDiscard: boolean } {
    const topDiscard = state.discardPile[state.discardPile.length - 1];
    
    if (!topDiscard || topDiscard.isJoker) {
      return { fromDiscard: false };
    }

    const aiPlayer = state.players[state.currentPlayerIndex];
    
    // Different strategies based on difficulty
    switch (this.difficulty) {
      case 'easy':
        // Easy AI: randomly decide, slight preference for deck
        return { fromDiscard: Math.random() < 0.3 };
      
      case 'normal':
        // Normal AI: take from discard if it helps complete a meld
        return { fromDiscard: this.cardHelpsWithMeld(topDiscard, aiPlayer.hand) && Math.random() < 0.6 };
      
      case 'hard':
        // Hard AI: strategic decision based on card value and meld potential
        return { fromDiscard: this.cardHelpsWithMeld(topDiscard, aiPlayer.hand) || topDiscard.isJoker };
      
      default:
        return { fromDiscard: false };
    }
  }

  private cardHelpsWithMeld(card: Card, hand: Card[]): boolean {
    // Check if adding this card to hand would create any valid melds
    const testHand = [...hand, card];
    
    // Try to find any 3-card combination that includes this card and forms a valid meld
    for (let i = 0; i < testHand.length - 2; i++) {
      for (let j = i + 1; j < testHand.length - 1; j++) {
        for (let k = j + 1; k < testHand.length; k++) {
          const combo = [testHand[i], testHand[j], testHand[k]];
          if (combo.some(c => c.id === card.id) && isValidMeld(combo)) {
            return true;
          }
        }
      }
    }
    
    return false;
  }

  private shouldTryMelding(state: GameState): boolean {
    const aiPlayer = state.players[state.currentPlayerIndex];
    
    // If already opened, always try to add cards
    if (aiPlayer.hasOpened) return true;

    // If not opened, check if we have enough for opening based on difficulty
    switch (this.difficulty) {
      case 'easy':
        return state.roundNumber > 2 && Math.random() < 0.5;
      case 'normal':
        return state.roundNumber > 1 && Math.random() < 0.7;
      case 'hard':
        return state.roundNumber > 1;
      default:
        return false;
    }
  }

  private tryMelding(state: GameState): GameState {
    let currentState = state;
    const aiPlayer = currentState.players[currentState.currentPlayerIndex];

    // Find all possible melds in hand
    const possibleMelds = this.findPossibleMelds(aiPlayer.hand);

    if (possibleMelds.length === 0) return currentState;

    // Try to create melds
    for (const meldCards of possibleMelds) {
      const cardIds = meldCards.map(c => c.id);
      const result = createMeld(currentState, cardIds);
      
      if (result.success) {
        currentState = result.newState;
        // For easy/normal AI, only create one meld at a time
        if (this.difficulty !== 'hard') break;
      }
    }

    return currentState;
  }

  private findPossibleMelds(hand: Card[]): Card[][] {
    const melds: Card[][] = [];
    const usedCards = new Set<string>();

    // Try to find all valid 3+ card combinations
    // Prioritize longer melds
    for (let length = Math.min(hand.length, 7); length >= 3; length--) {
      const combos = this.getCombinations(hand, length);
      
      for (const combo of combos) {
        // Skip if any card is already used
        if (combo.some(c => usedCards.has(c.id))) continue;
        
        if (isValidMeld(combo)) {
          melds.push(combo);
          combo.forEach(c => usedCards.add(c.id));
        }
      }
    }

    return melds;
  }

  private getCombinations(arr: Card[], size: number): Card[][] {
    if (size > arr.length) return [];
    if (size === arr.length) return [arr];
    if (size === 1) return arr.map(c => [c]);

    const combinations: Card[][] = [];

    for (let i = 0; i <= arr.length - size; i++) {
      const head = arr[i];
      const tailCombos = this.getCombinations(arr.slice(i + 1), size - 1);
      
      for (const tail of tailCombos) {
        combinations.push([head, ...tail]);
      }
    }

    return combinations;
  }

  private tryAddingToMelds(state: GameState): GameState {
    let currentState = state;
    const aiPlayer = currentState.players[currentState.currentPlayerIndex];

    if (!aiPlayer.hasOpened) return currentState;

    // Try to add cards to any existing melds (own or opponent's)
    for (const player of currentState.players) {
      for (const meld of player.melds) {
        for (const card of aiPlayer.hand) {
          if (canAddToMeld(meld, card)) {
            const result = addToMeld(currentState, meld.id, card.id, player.id);
            if (result.success) {
              currentState = result.newState;
              // For easy AI, only add one card at a time
              if (this.difficulty === 'easy') return currentState;
            }
          }
        }
      }
    }

    return currentState;
  }

  private chooseCardToDiscard(state: GameState): Card {
    const aiPlayer = state.players[state.currentPlayerIndex];
    const hand = aiPlayer.hand;

    if (hand.length === 0) {
      throw new Error('No cards to discard');
    }

    // Don't discard jokers unless it's the last card
    const nonJokers = hand.filter(c => !c.isJoker);
    
    if (nonJokers.length === 0) {
      return hand[0];
    }

    switch (this.difficulty) {
      case 'easy':
        // Random non-joker card
        return nonJokers[Math.floor(Math.random() * nonJokers.length)];
      
      case 'normal':
      case 'hard':
        // Discard the card that's least likely to form a meld
        return this.findLeastUsefulCard(nonJokers);
      
      default:
        return nonJokers[0];
    }
  }

  private findLeastUsefulCard(cards: Card[]): Card {
    // Score each card based on how many potential melds it could form
    const scores = cards.map(card => ({
      card,
      score: this.calculateCardUsefulness(card, cards),
    }));

    // Sort by score (lower is less useful)
    scores.sort((a, b) => a.score - b.score);

    return scores[0].card;
  }

  private calculateCardUsefulness(card: Card, hand: Card[]): number {
    let score = 0;

    // Check how many other cards it could form sets with
    const sameRank = hand.filter(c => c.id !== card.id && c.rank === card.rank && !c.isJoker);
    score += sameRank.length * 2;

    // Check how many other cards it could form runs with
    const sameSuit = hand.filter(c => c.id !== card.id && c.suit === card.suit && !c.isJoker);
    score += sameSuit.length;

    return score;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
