import type { FC } from 'react';
import type { Card } from '../types/poker';
import { formatRank } from '../utils/pokerEngine';

interface CardViewProps {
  card: Card;
  selected?: boolean;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
}

const SUIT_SYMBOLS: Record<Card['suit'], string> = {
  S: '♠',
  H: '♥',
  D: '♦',
  C: '♣',
};

export const CardView: FC<CardViewProps> = ({
  card,
  selected = false,
  disabled = false,
  size = 'md',
  onClick,
}) => {
  const isRed = card.suit === 'H' || card.suit === 'D';

  const sizeClasses = {
    sm: 'w-9 h-12 text-xs',
    md: 'w-11 h-16 text-sm',
    lg: 'w-14 h-20 text-base',
  }[size];

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`relative rounded-lg border font-bold select-none transition-all flex flex-col items-center justify-between p-1 shadow-sm ${sizeClasses} ${
        isRed ? 'text-rose-600' : 'text-slate-900'
      } ${
        selected
          ? 'bg-amber-100 border-amber-500 ring-2 ring-amber-400 -translate-y-1'
          : 'bg-white border-slate-300 hover:border-emerald-500 hover:-translate-y-0.5'
      } ${disabled ? 'opacity-35 cursor-not-allowed hover:translate-y-0' : 'cursor-pointer'}`}
    >
      <span className="self-start leading-none">{formatRank(card.rank)}</span>
      <span className="text-base leading-none">{SUIT_SYMBOLS[card.suit]}</span>
      <span className="self-end leading-none rotate-180">{formatRank(card.rank)}</span>
    </button>
  );
};
