import type { FC } from 'react';
import type { Card } from '../types/poker';
import { createFullDeck, SUITS } from '../utils/pokerEngine';
import { CardView } from './CardView';

interface DeckPickerProps {
  selectedCards: Card[];
  onToggleCard: (card: Card) => void;
  title: string;
}

const FULL_DECK = createFullDeck();

export const DeckPicker: FC<DeckPickerProps> = ({
  selectedCards,
  onToggleCard,
  title,
}) => {
  const selectedIds = new Set(selectedCards.map((c) => c.id));
  const isFull = selectedCards.length >= 13;

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
      <h3 className="text-sm font-semibold text-slate-300 mb-3">{title}</h3>
      <div className="space-y-2 overflow-x-auto pb-1">
        {SUITS.map((suit) => {
          const suitCards = FULL_DECK.filter((c) => c.suit === suit).sort(
            (a, b) => b.rank - a.rank
          );
          return (
            <div key={suit} className="flex items-center gap-1.5 min-w-max">
              {suitCards.map((card) => {
                const isSelected = selectedIds.has(card.id);
                return (
                  <CardView
                    key={card.id}
                    card={card}
                    size="sm"
                    selected={isSelected}
                    disabled={!isSelected && isFull}
                    onClick={() => onToggleCard(card)}
                  />
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
};
