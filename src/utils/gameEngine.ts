import type { GameState, Player, Card, Meld, Difficulty } from '../types/game';
import { createDeck, shuffleDeck } from './deck';
import { isValidMeld, canOpen, canAddToMeld, canReplaceJoker, canDiscardJoker, getMeldType } from './meldValidator';

export function createInitialGameState(difficulty: Difficulty): GameState {
  const deck = shuffleDeck(createDeck());
  
  // Create players
  const players: Player[] = [
    {
      id: 'player',
      name: 'You',
      hand: [],
      melds: [],
      hasOpened: false,
      isAI: false,
    },
    {
      id: 'ai',
      name: 'AI',
      hand: [],
      melds: [],
      hasOpened: false,
      isAI: true,
    },
  ];

  // Deal cards (player gets 15, AI gets 14)
  players[0].hand = deck.splice(0, 15);
  players[1].hand = deck.splice(0, 14);

  return {
    deck,
    discardPile: [],
    players,
    currentPlayerIndex: 0,
    roundNumber: 1,
    gameOver: false,
    winner: null,
    lastAction: 'Game started',
    difficulty,
  };
}

export function drawCard(state: GameState, fromDiscard: boolean): { newState: GameState; drawnCard: Card | null } {
  const newState = { ...state };
  const player = { ...newState.players[newState.currentPlayerIndex] };
  let drawnCard: Card | null = null;

  if (fromDiscard && newState.discardPile.length > 0) {
    // Check if can draw from discard pile
    const topCard = newState.discardPile[newState.discardPile.length - 1];
    
    // Cannot draw a joker that was just discarded (joker burial rule)
    if (topCard.isJoker && newState.lastAction.includes('discarded')) {
      return { newState: state, drawnCard: null };
    }

    drawnCard = newState.discardPile.pop()!;
    player.hand = [...player.hand, drawnCard];
    newState.lastAction = `${player.name} drew from discard pile`;
  } else if (newState.deck.length > 0) {
    drawnCard = newState.deck.pop()!;
    player.hand = [...player.hand, drawnCard];
    newState.lastAction = `${player.name} drew from deck`;
  }

  newState.players = [...newState.players];
  newState.players[newState.currentPlayerIndex] = player;

  return { newState, drawnCard };
}

export function discardCard(state: GameState, cardId: string): { newState: GameState; success: boolean; error?: string } {
  const newState = { ...state };
  const player = { ...newState.players[newState.currentPlayerIndex] };
  
  const cardIndex = player.hand.findIndex(c => c.id === cardId);
  if (cardIndex === -1) {
    return { newState: state, success: false, error: 'Card not found in hand' };
  }

  const card = player.hand[cardIndex];

  // Check joker burial rule
  if (!canDiscardJoker(player.hand, card)) {
    return { newState: state, success: false, error: 'Cannot discard joker unless it is your last card' };
  }

  // Remove card from hand
  player.hand = player.hand.filter(c => c.id !== cardId);
  newState.discardPile = [...newState.discardPile, card];
  newState.lastAction = `${player.name} discarded ${card.isJoker ? 'Joker' : card.rank}`;

  // Check win condition - player must have 0 cards after discard
  if (player.hand.length === 0 && player.hasOpened) {
    newState.gameOver = true;
    newState.winner = player.id;
    newState.lastAction = `${player.name} wins!`;
  } else {
    // Move to next player
    newState.currentPlayerIndex = (newState.currentPlayerIndex + 1) % newState.players.length;
    
    // Increment round number when it comes back to first player
    if (newState.currentPlayerIndex === 0) {
      newState.roundNumber++;
    }
  }

  newState.players = [...newState.players];
  newState.players[state.currentPlayerIndex] = player;

  return { newState, success: true };
}

export function createMeld(state: GameState, cardIds: string[]): { newState: GameState; success: boolean; error?: string } {
  const newState = { ...state };
  const player = { ...newState.players[newState.currentPlayerIndex] };

  // Get cards from hand
  const cards = cardIds.map(id => player.hand.find(c => c.id === id)).filter(c => c !== undefined) as Card[];
  
  if (cards.length !== cardIds.length) {
    return { newState: state, success: false, error: 'Some cards not found in hand' };
  }

  // Validate meld
  if (!isValidMeld(cards)) {
    return { newState: state, success: false, error: 'Invalid meld' };
  }

  const meldType = getMeldType(cards);
  if (!meldType) {
    return { newState: state, success: false, error: 'Invalid meld type' };
  }

  const newMeld: Meld = {
    id: `meld-${Date.now()}-${Math.random()}`,
    type: meldType,
    cards,
  };

  // If player hasn't opened, check opening rules
  if (!player.hasOpened) {
    const testMelds = [...player.melds, newMeld];
    const openCheck = canOpen(testMelds, newState.roundNumber);
    
    if (!openCheck.valid) {
      return { newState: state, success: false, error: openCheck.reason };
    }
    
    player.hasOpened = true;
  }

  // Add meld and remove cards from hand
  player.melds = [...player.melds, newMeld];
  player.hand = player.hand.filter(c => !cardIds.includes(c.id));

  newState.players = [...newState.players];
  newState.players[newState.currentPlayerIndex] = player;
  newState.lastAction = `${player.name} created a ${meldType}`;

  return { newState, success: true };
}

export function addToMeld(state: GameState, meldId: string, cardId: string, targetPlayerId?: string): { newState: GameState; success: boolean; error?: string } {
  const newState = { ...state };
  const currentPlayer = { ...newState.players[newState.currentPlayerIndex] };

  // Player must have opened to add to melds
  if (!currentPlayer.hasOpened) {
    return { newState: state, success: false, error: 'Must open first' };
  }

  // Find the card in current player's hand
  const card = currentPlayer.hand.find(c => c.id === cardId);
  if (!card) {
    return { newState: state, success: false, error: 'Card not found in hand' };
  }

  // Find the target player and meld
  const targetPlayerIndex = targetPlayerId 
    ? newState.players.findIndex(p => p.id === targetPlayerId)
    : newState.currentPlayerIndex;

  if (targetPlayerIndex === -1) {
    return { newState: state, success: false, error: 'Target player not found' };
  }

  const targetPlayer = { ...newState.players[targetPlayerIndex] };
  const meldIndex = targetPlayer.melds.findIndex(m => m.id === meldId);
  
  if (meldIndex === -1) {
    return { newState: state, success: false, error: 'Meld not found' };
  }

  const meld = { ...targetPlayer.melds[meldIndex] };

  // Check if card can be added to meld
  if (!canAddToMeld(meld, card)) {
    return { newState: state, success: false, error: 'Card cannot be added to this meld' };
  }

  // Add card to meld
  meld.cards = [...meld.cards, card];
  targetPlayer.melds = [...targetPlayer.melds];
  targetPlayer.melds[meldIndex] = meld;

  // Remove card from current player's hand
  currentPlayer.hand = currentPlayer.hand.filter(c => c.id !== cardId);

  newState.players = [...newState.players];
  newState.players[newState.currentPlayerIndex] = currentPlayer;
  newState.players[targetPlayerIndex] = targetPlayer;
  newState.lastAction = `${currentPlayer.name} added to meld`;

  return { newState, success: true };
}

export function replaceJokerInMeld(state: GameState, meldId: string, jokerIndex: number, cardId: string, targetPlayerId?: string): { newState: GameState; success: boolean; error?: string } {
  const newState = { ...state };
  const currentPlayer = { ...newState.players[newState.currentPlayerIndex] };

  // Player must have opened to replace jokers
  if (!currentPlayer.hasOpened) {
    return { newState: state, success: false, error: 'Must open first' };
  }

  // Find the card in current player's hand
  const card = currentPlayer.hand.find(c => c.id === cardId);
  if (!card) {
    return { newState: state, success: false, error: 'Card not found in hand' };
  }

  // Find the target player and meld
  const targetPlayerIndex = targetPlayerId 
    ? newState.players.findIndex(p => p.id === targetPlayerId)
    : newState.currentPlayerIndex;

  if (targetPlayerIndex === -1) {
    return { newState: state, success: false, error: 'Target player not found' };
  }

  const targetPlayer = { ...newState.players[targetPlayerIndex] };
  const meldIndex = targetPlayer.melds.findIndex(m => m.id === meldId);
  
  if (meldIndex === -1) {
    return { newState: state, success: false, error: 'Meld not found' };
  }

  const meld = { ...targetPlayer.melds[meldIndex] };

  // Check if replacement is valid
  if (!canReplaceJoker(meld, jokerIndex, card)) {
    return { newState: state, success: false, error: 'Cannot replace joker with this card' };
  }

  // Replace joker
  const joker = meld.cards[jokerIndex];
  meld.cards = [...meld.cards];
  meld.cards[jokerIndex] = card;
  
  targetPlayer.melds = [...targetPlayer.melds];
  targetPlayer.melds[meldIndex] = meld;

  // Remove card from current player's hand and add joker
  currentPlayer.hand = currentPlayer.hand.filter(c => c.id !== cardId);
  currentPlayer.hand = [...currentPlayer.hand, joker];

  newState.players = [...newState.players];
  newState.players[newState.currentPlayerIndex] = currentPlayer;
  newState.players[targetPlayerIndex] = targetPlayer;
  newState.lastAction = `${currentPlayer.name} replaced a joker`;

  return { newState, success: true };
}

export function getCurrentPlayer(state: GameState): Player {
  return state.players[state.currentPlayerIndex];
}

export function getOtherPlayer(state: GameState): Player {
  return state.players[(state.currentPlayerIndex + 1) % state.players.length];
}
