import type { Meld as MeldType } from '../types/game';
import { Card } from './Card';
import './MeldDisplay.css';

interface MeldDisplayProps {
  melds: MeldType[];
  playerName: string;
  onMeldClick?: (meldId: string) => void;
}

export function MeldDisplay({ melds, playerName, onMeldClick }: MeldDisplayProps) {
  if (melds.length === 0) {
    return null;
  }

  return (
    <div className="meld-display">
      <h4 className="meld-display-title">{playerName}'s Melds</h4>
      <div className="meld-list">
        {melds.map((meld) => (
          <div
            key={meld.id}
            className={`meld ${onMeldClick ? 'meld-clickable' : ''}`}
            onClick={() => onMeldClick?.(meld.id)}
          >
            <div className="meld-type">{meld.type}</div>
            <div className="meld-cards">
              {meld.cards.map((card) => (
                <Card key={card.id} card={card} size="small" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
