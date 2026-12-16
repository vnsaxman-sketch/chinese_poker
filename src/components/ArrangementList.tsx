import { useState, type FC } from 'react';
import type { Arrangement, StrategyStyle } from '../types/poker';
import { CardView } from './CardView';

interface ArrangementListProps {
  arrangements: Arrangement[];
  t: Record<string, string>;
}

export const ArrangementList: FC<ArrangementListProps> = ({
  arrangements,
  t,
}) => {
  const [filterStyle, setFilterStyle] = useState<'all' | StrategyStyle>('all');

  if (arrangements.length === 0) {
    return (
      <div className="bg-slate-900/60 border border-dashed border-slate-700 rounded-xl p-8 text-center text-slate-400">
        {t.noValidArrangements}
      </div>
    );
  }

  const filtered =
    filterStyle === 'all'
      ? arrangements
      : arrangements.filter((a) => a.style === filterStyle);

  const styleBadgeColor: Record<StrategyStyle, string> = {
    balanced: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    strong_back: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    strong_middle: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(['all', 'balanced', 'strong_back', 'strong_middle'] as const).map(
          (st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStyle(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                filterStyle === st
                  ? 'bg-emerald-600 text-white border-emerald-500'
                  : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
              }`}
            >
              {st === 'all' ? t.filterAll : t[`style_${st}`]}
            </button>
          )
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {filtered.map((arr, index) => (
          <div
            key={arr.id}
            className={`rounded-xl border p-4 transition ${
              index === 0
                ? 'bg-slate-900 border-emerald-500/60 shadow-lg shadow-emerald-950/30'
                : 'bg-slate-900/80 border-slate-800'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-slate-800 text-xs font-bold text-slate-200">
                  #{index + 1}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                    styleBadgeColor[arr.style]
                  }`}
                >
                  {t[`style_${arr.style}`]}
                </span>
              </div>

              <div className="flex items-center gap-3 text-right">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-400">
                    {t.expectedHands}
                  </div>
                  <div className="text-sm font-bold text-slate-100">
                    {arr.ev.expectedHandsWon.toFixed(2)} / 9
                  </div>
                </div>
                <div className="bg-slate-950 px-3 py-1 rounded-lg border border-slate-800">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400">
                    {t.evTotal}
                  </div>
                  <div
                    className={`text-base font-extrabold ${
                      arr.ev.totalEV >= 0 ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {arr.ev.totalEV >= 0 ? '+' : ''}
                    {arr.ev.totalEV.toFixed(2)}
                  </div>
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-400 mb-3">
              {t[`style_${arr.style}_desc`]}
            </p>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between bg-slate-950/70 p-2 rounded-lg">
                <div>
                  <div className="text-xs font-semibold text-slate-400">
                    {t.frontHand}
                  </div>
                  <div className="text-xs font-bold text-emerald-300">
                    {t[`rank_${arr.frontEval.category}`]}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {t.winRate}: {(arr.ev.frontWinRate * 100).toFixed(1)}%
                  </div>
                </div>
                <div className="flex gap-1">
                  {arr.front.map((c) => (
                    <CardView key={c.id} card={c} size="sm" />
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between bg-slate-950/70 p-2 rounded-lg">
                <div>
                  <div className="text-xs font-semibold text-slate-400">
                    {t.middleHand}
                  </div>
                  <div className="text-xs font-bold text-sky-300">
                    {t[`rank_${arr.middleEval.category}`]}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {t.winRate}: {(arr.ev.middleWinRate * 100).toFixed(1)}%
                  </div>
                </div>
                <div className="flex gap-1">
                  {arr.middle.map((c) => (
                    <CardView key={c.id} card={c} size="sm" />
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between bg-slate-950/70 p-2 rounded-lg">
                <div>
                  <div className="text-xs font-semibold text-slate-400">
                    {t.backHand}
                  </div>
                  <div className="text-xs font-bold text-amber-300">
                    {t[`rank_${arr.backEval.category}`]}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {t.winRate}: {(arr.ev.backWinRate * 100).toFixed(1)}%
                  </div>
                </div>
                <div className="flex gap-1">
                  {arr.back.map((c) => (
                    <CardView key={c.id} card={c} size="sm" />
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-3 pt-2 border-t border-slate-800/80 flex justify-between text-xs text-slate-400">
              <span>
                {t.baseUnits}:{' '}
                <strong className="text-slate-200">
                  {arr.ev.baseUnits >= 0 ? '+' : ''}
                  {arr.ev.baseUnits.toFixed(2)}
                </strong>
              </span>
              <span>
                {t.bonusUnits}:{' '}
                <strong className="text-amber-300">
                  {arr.ev.bonusUnits >= 0 ? '+' : ''}
                  {arr.ev.bonusUnits.toFixed(2)}
                </strong>
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
