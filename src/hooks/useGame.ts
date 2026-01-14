import { useState, useEffect, useCallback } from 'react';
import type { GameState, Difficulty } from '../types/game';
import { createInitialGameState, drawCard, discardCard, createMeld, addToMeld, getCurrentPlayer } from '../utils/gameEngine';
import { AIPlayer } from '../ai/aiPlayer';
import { saveGameState, loadGameState } from '../utils/storage';

export function useGame(difficulty: Difficulty) {
  const [gameState, setGameState] = useState<GameState | null>(() => {
    // Initialize or load game on first render
    const savedState = loadGameState();
    if (savedState && savedState.difficulty === difficulty) {
      return savedState;
    } else {
      return createInitialGameState(difficulty);
    }
  });
  const [selectedCards, setSelectedCards] = useState<string[]>([]);
  const [aiPlayer] = useState(() => new AIPlayer(difficulty));
  const [isAIThinking, setIsAIThinking] = useState(false);

  // Save game state whenever it changes
  useEffect(() => {
    if (gameState) {
      saveGameState(gameState);
    }
  }, [gameState]);

  // Handle AI turn
  useEffect(() => {
    if (!gameState || gameState.gameOver) return;

    const currentPlayer = getCurrentPlayer(gameState);
    if (currentPlayer.isAI && !isAIThinking) {
      let cancelled = false;
      
      // Small delay before AI starts, then set thinking state
      setTimeout(() => {
        if (!cancelled) {
          setIsAIThinking(true);
          aiPlayer.playTurn(gameState).then(newState => {
            if (!cancelled) {
              setGameState(newState);
              setIsAIThinking(false);
            }
          });
        }
      }, 1000);

      return () => {
        cancelled = true;
      };
    }
  }, [gameState, aiPlayer, isAIThinking]);

  const handleDrawFromDeck = useCallback(() => {
    if (!gameState || isAIThinking) return;
    
    const currentPlayer = getCurrentPlayer(gameState);
    if (currentPlayer.isAI) return;

    const { newState } = drawCard(gameState, false);
    setGameState(newState);
  }, [gameState, isAIThinking]);

  const handleDrawFromDiscard = useCallback(() => {
    if (!gameState || isAIThinking) return;
    
    const currentPlayer = getCurrentPlayer(gameState);
    if (currentPlayer.isAI) return;

    if (gameState.discardPile.length === 0) return;

    const { newState } = drawCard(gameState, true);
    setGameState(newState);
  }, [gameState, isAIThinking]);

  const handleDiscard = useCallback((cardId: string) => {
    if (!gameState || isAIThinking) return;

    const { newState, success, error } = discardCard(gameState, cardId);
    if (success) {
      setGameState(newState);
      setSelectedCards([]);
    } else {
      alert(error || 'Cannot discard this card');
    }
  }, [gameState, isAIThinking]);

  const toggleCardSelection = useCallback((cardId: string) => {
    setSelectedCards(prev => {
      if (prev.includes(cardId)) {
        return prev.filter(id => id !== cardId);
      } else {
        return [...prev, cardId];
      }
    });
  }, []);

  const handleCreateMeld = useCallback(() => {
    if (!gameState || selectedCards.length < 3 || isAIThinking) return;

    const { newState, success, error } = createMeld(gameState, selectedCards);
    if (success) {
      setGameState(newState);
      setSelectedCards([]);
    } else {
      alert(error || 'Cannot create meld with selected cards');
    }
  }, [gameState, selectedCards, isAIThinking]);

  const handleAddToMeld = useCallback((meldId: string, targetPlayerId: string) => {
    if (!gameState || selectedCards.length !== 1 || isAIThinking) return;

    const { newState, success, error } = addToMeld(gameState, meldId, selectedCards[0], targetPlayerId);
    if (success) {
      setGameState(newState);
      setSelectedCards([]);
    } else {
      alert(error || 'Cannot add card to meld');
    }
  }, [gameState, selectedCards, isAIThinking]);

  const resetGame = useCallback(() => {
    setGameState(createInitialGameState(difficulty));
    setSelectedCards([]);
  }, [difficulty]);

  return {
    gameState,
    selectedCards,
    isAIThinking,
    handleDrawFromDeck,
    handleDrawFromDiscard,
    handleDiscard,
    toggleCardSelection,
    handleCreateMeld,
    handleAddToMeld,
    resetGame,
  };
}
