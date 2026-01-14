import { useState } from 'react';
import type { Difficulty } from '../types/game';
import { useGame } from '../hooks/useGame';
import { Hand } from './Hand';
import { Card } from './Card';
import { MeldDisplay } from './MeldDisplay';
import { getCurrentPlayer, getOtherPlayer } from '../utils/gameEngine';
import './Game.css';

export function Game() {
  const [difficulty, setDifficulty] = useState<Difficulty>('normal');
  const [gameStarted, setGameStarted] = useState(false);

  const {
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
  } = useGame(difficulty);

  if (!gameStarted) {
    return (
      <div className="game game-menu">
        <div className="menu-container">
          <h1 className="game-title">Remi 51</h1>
          <p className="game-subtitle">Balkan Rummy</p>
          
          <div className="difficulty-selector">
            <h2>Select Difficulty</h2>
            <div className="difficulty-buttons">
              <button
                className={`difficulty-btn ${difficulty === 'easy' ? 'selected' : ''}`}
                onClick={() => setDifficulty('easy')}
              >
                Easy
              </button>
              <button
                className={`difficulty-btn ${difficulty === 'normal' ? 'selected' : ''}`}
                onClick={() => setDifficulty('normal')}
              >
                Normal
              </button>
              <button
                className={`difficulty-btn ${difficulty === 'hard' ? 'selected' : ''}`}
                onClick={() => setDifficulty('hard')}
              >
                Hard
              </button>
            </div>
          </div>

          <button className="start-btn" onClick={() => setGameStarted(true)}>
            Start Game
          </button>

          <div className="rules-summary">
            <h3>Quick Rules</h3>
            <ul>
              <li>15/14 cards dealt, draw 1 and discard 1 per turn</li>
              <li>Open with ≥51 points in valid melds (sets or runs of 3+ cards)</li>
              <li>Cannot open in first round</li>
              <li>Max 1 joker per meld when opening</li>
              <li>After opening, add to any melds or create new ones</li>
              <li>Must discard final card to win</li>
              <li>Cannot discard joker alone unless it's your last card</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  if (!gameState) {
    return <div className="game loading">Loading...</div>;
  }

  const currentPlayer = getCurrentPlayer(gameState);
  const otherPlayer = getOtherPlayer(gameState);
  const isPlayerTurn = !currentPlayer.isAI;

  const handleCardClick = (cardId: string) => {
    if (!isPlayerTurn || isAIThinking) return;
    toggleCardSelection(cardId);
  };

  const handleNewGame = () => {
    resetGame();
    setGameStarted(false);
  };

  return (
    <div className="game">
      <div className="game-header">
        <h1>Remi 51</h1>
        <div className="game-info">
          <span>Round: {gameState.roundNumber}</span>
          <span>Difficulty: {difficulty}</span>
          <span className={`turn-indicator ${isPlayerTurn ? 'your-turn' : ''}`}>
            {isPlayerTurn ? 'Your Turn' : "AI's Turn"}
          </span>
        </div>
      </div>

      {gameState.gameOver && (
        <div className="game-over">
          <h2>{gameState.winner === 'player' ? 'You Win! 🎉' : 'AI Wins!'}</h2>
          <button onClick={handleNewGame}>New Game</button>
        </div>
      )}

      <div className="game-board">
        {/* AI Player Area */}
        <div className="player-area ai-area">
          <Hand
            cards={otherPlayer.hand}
            isHidden={true}
            label={`${otherPlayer.name} (AI)`}
          />
          <MeldDisplay melds={otherPlayer.melds} playerName={otherPlayer.name} />
        </div>

        {/* Center Area - Deck and Discard */}
        <div className="center-area">
          <div className="deck-area">
            <div className="deck-container">
              <Card
                card={{ id: 'deck', suit: 'hearts', rank: 'A', isJoker: false }}
                isHidden={true}
                onClick={isPlayerTurn && !isAIThinking ? handleDrawFromDeck : undefined}
              />
              <div className="deck-label">Deck ({gameState.deck.length})</div>
            </div>

            <div className="discard-container">
              {gameState.discardPile.length > 0 ? (
                <Card
                  card={gameState.discardPile[gameState.discardPile.length - 1]}
                  onClick={isPlayerTurn && !isAIThinking ? handleDrawFromDiscard : undefined}
                />
              ) : (
                <div className="empty-pile">Discard Pile</div>
              )}
              <div className="deck-label">Discard ({gameState.discardPile.length})</div>
            </div>
          </div>

          <div className="action-message">
            {isAIThinking ? 'AI is thinking...' : gameState.lastAction}
          </div>
        </div>

        {/* Player Area */}
        <div className="player-area">
          <MeldDisplay
            melds={currentPlayer.melds}
            playerName={currentPlayer.name}
            onMeldClick={
              selectedCards.length === 1 && currentPlayer.hasOpened
                ? (meldId) => handleAddToMeld(meldId, currentPlayer.id)
                : undefined
            }
          />
          <Hand
            cards={currentPlayer.hand}
            selectedCards={selectedCards}
            onCardClick={handleCardClick}
            label={currentPlayer.name}
          />

          {isPlayerTurn && !gameState.gameOver && (
            <div className="player-actions">
              <button
                onClick={handleCreateMeld}
                disabled={selectedCards.length < 3 || isAIThinking}
                className="action-btn"
              >
                Create Meld ({selectedCards.length} selected)
              </button>
              {selectedCards.length === 1 && (
                <button
                  onClick={() => handleDiscard(selectedCards[0])}
                  disabled={isAIThinking}
                  className="action-btn discard-btn"
                >
                  Discard Selected Card
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="game-footer">
        <button onClick={handleNewGame} className="new-game-btn">
          New Game
        </button>
        <div className="game-status">
          {currentPlayer.hasOpened && <span className="status-badge">✓ Opened</span>}
          {!currentPlayer.hasOpened && gameState.roundNumber === 1 && (
            <span className="status-badge warning">Cannot open in round 1</span>
          )}
        </div>
      </div>
    </div>
  );
}
