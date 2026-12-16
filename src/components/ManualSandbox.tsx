import { useEffect, useMemo, useState, type FC } from 'react';
import type { Arrangement, Card, TableRulesConfig } from '../types/poker';
import {
  DEFAULT_TABLE_RULES,
  evaluate3CardHand,
  evaluate5CardHand,
  isArrangementValid,
  simulateArrangementEV,
} from '../utils/pokerEngine';
import { CardView } from './CardView';

interface ManualSandboxProps {
  cards13: Card[];
  bestArrangement?: Arrangement;
  rules?: TableRulesConfig;
  t: Record<string, string>;
}

export const ManualSandbox: FC<ManualSandboxProps> = ({
  cards13,
  bestArrangement,
  rules = DEFAULT_TABLE_RULES,
  t,
}) => {
  const [front, setFront] = useState<Card[]>([]);
  const [middle, setMiddle] = useState<Card[]>([]);
  const [back, setBack] = useState<Card[]>([]);
  const [activeTarget, setActiveTarget] = useState<'front' | 'middle' | 'back'>('front');

  useEffect(() => {
    setFront([]);
    setMiddle([]);
    setBack([]);
  }, [cards13]);

  const assignedIds = new Set([
    ...front.map((c) => c.id),
    ...middle.map((c) => c.id),
    ...back.map((c) => c.id),
  ]);

  const unassigned = cards13.filter((c) => !assignedIds.has(c.id));

  const assignCard = (card: Card) => {
    if (activeTarget === 'front' && front.length < 3) {
      const next = [...front, card];
      setFront(next);
      if (next.length === 3) setActiveTarget('middle');
    } else if (activeTarget === 'middle' && middle.length < 5) {
      const next = [...middle, card];
      setMiddle(next);
      if (next.length === 5) setActiveTarget('back');
    } else if (activeTarget === 'back' && back.length < 5) {
      setBack([...back, card]);
    }
  };

  const removeCard = (slot: 'front' | 'middle' | 'back', card: Card) => {
    if (slot === 'front') setFront(front.filter((c) => c.id !== card.id));
    if (slot === 'middle') setMiddle(middle.filter((c) => c.id !== card.id));
    if (slot === 'back') setBack(back.filter((c) => c.id !== card.id));
    setActiveTarget(slot);
  };

  const loadBest = () => {
    if (!bestArrangement) return;
    setFront(bestArrangement.front);
    setMiddle(bestArrangement.middle);
    setBack(bestArrangement.back);
  };

  const isComplete = front.length === 3 && middle.length === 5 && back.length === 5;

  const evaluation = useMemo(() => {
    if (!isComplete) return null;
    const fEval = evaluate3CardHand(front);
    const mEval = evaluate5CardHand(middle);
    const bEval = evaluate5CardHand(back);
    const valid = isArrangementValid(fEval, mEval, bEval);
    const ev = simulateArrangementEV(fEval, mEval, bEval, cards13, 600, rules);
    return { fEval, mEval, bEval, valid, ev };
  }, [isComplete, front, middle, back, cards13, rules]);

  if (cards13.length !== 13) {
    return (
      <div className="bg-slate-900/60 border border-dashed border-slate-700 rounded-xl p-8 text-center text-slate-400">
        {t.noValidArrangements}
      </div>
    );
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-300">{t.sandboxInstructions}</p>
        {bestArrangement && (
          <button
            type="button"
            onClick={loadBest}
            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white transition"
          >
            {t.autoFillSandbox}
          </button>
        )}
      </div>

      <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
        <div className="text-xs font-semibold text-slate-400 mb-2">
          {t.unassignedCards} ({unassigned.length})
        </div>
        <div className="flex flex-wrap gap-2 min-h-[4rem]">
          {unassigned.map((c) => (
            <CardView key={c.id} card={c} onClick={() => assignCard(c)} />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {(
          [
            { key: 'front', label: t.frontHand, max: 3, items: front },
            { key: 'middle', label: t.middleHand, max: 5, items: middle },
            { key: 'back', label: t.backHand, max: 5, items: back },
          ] as const
        ).map((slot) => (
          <div
            key={slot.key}
            onClick={() => setActiveTarget(slot.key)}
            className={`p-3 rounded-xl border cursor-pointer transition ${
              activeTarget === slot.key
                ? 'bg-slate-950 border-emerald-500 ring-1 ring-emerald-500'
                : 'bg-slate-950/60 border-slate-800 hover:border-slate-600'
            }`}
          >
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-bold text-slate-200">{slot.label}</span>
              <span className="text-xs text-slate-400">
                {slot.items.length}/{slot.max}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5 min-h-[4.25rem]">
              {slot.items.map((c) => (
                <CardView
                  key={c.id}
                  card={c}
                  size="sm"
                  onClick={() => removeCard(slot.key, c)}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {evaluation && (
        <div
          className={`p-4 rounded-xl border ${
            evaluation.valid
              ? 'bg-emerald-950/30 border-emerald-500/50'
              : 'bg-rose-950/40 border-rose-500/60'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div
                className={`text-sm font-extrabold ${
                  evaluation.valid ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {evaluation.valid ? t.validHand : t.foulHand}
              </div>
              <div className="text-xs text-slate-300 mt-1">
                {t[`rank_${evaluation.fEval.category}`]} →{' '}
                {t[`rank_${evaluation.mEval.category}`]} →{' '}
                {t[`rank_${evaluation.bEval.category}`]}
              </div>
            </div>

            <div className="flex gap-6">
              <div>
                <div className="text-[11px] text-slate-400">{t.expectedHands}</div>
                <div className="text-lg font-bold text-white">
                  {evaluation.ev.expectedHandsWon.toFixed(2)} / 9
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">{t.evTotal}</div>
                <div
                  className={`text-xl font-extrabold ${
                    evaluation.ev.totalEV >= 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {evaluation.ev.totalEV >= 0 ? '+' : ''}
                  {evaluation.ev.totalEV.toFixed(2)}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
