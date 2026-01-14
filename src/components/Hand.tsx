import type { Card as CardType } from '../types/game';
import { Card } from './Card';
import './Hand.css';

interface HandProps {
  cards: CardType[];
  isHidden?: boolean;
  selectedCards?: string[];
  onCardClick?: (cardId: string) => void;
  label: string;
}

export function Hand({ cards, isHidden, selectedCards = [], onCardClick, label }: HandProps) {
  return (
    <div className="hand">
      <h3 className="hand-label">{label} ({cards.length} cards)</h3>
      <div className="hand-cards">
        {cards.map((card) => (
          <Card
            key={card.id}
            card={card}
            isHidden={isHidden}
            isSelected={selectedCards.includes(card.id)}
            onClick={onCardClick ? () => onCardClick(card.id) : undefined}
          />
        ))}
      </div>
    </div>
  );
}
