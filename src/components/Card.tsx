import type { Card as CardType } from '../types/game';
import { getCardDisplayName, getSuitColor } from '../utils/deck';
import './Card.css';

interface CardProps {
  card: CardType;
  isSelected?: boolean;
  isHidden?: boolean;
  onClick?: () => void;
  size?: 'small' | 'medium' | 'large';
}

export function Card({ card, isSelected, isHidden, onClick, size = 'medium' }: CardProps) {
  if (isHidden) {
    return (
      <div 
        className={`card card-back card-${size} ${onClick ? 'card-clickable' : ''}`}
        onClick={onClick}
      >
        <div className="card-pattern"></div>
      </div>
    );
  }

  const color = getSuitColor(card.suit);
  const displayName = getCardDisplayName(card);

  return (
    <div
      className={`card card-${size} ${isSelected ? 'card-selected' : ''} ${onClick ? 'card-clickable' : ''}`}
      onClick={onClick}
      style={{ color }}
    >
      <div className="card-content">
        <div className="card-corner top-left">{displayName}</div>
        <div className="card-center">{displayName}</div>
        <div className="card-corner bottom-right">{displayName}</div>
      </div>
    </div>
  );
}
