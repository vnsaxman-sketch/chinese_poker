import { useState, type FC } from 'react';
import type { Card, TableRulesConfig } from '../types/poker';
import {
  compareEvaluatedHands,
  DEFAULT_TABLE_RULES,
  evaluate5CardHand,
} from '../utils/pokerEngine';
import { CardView } from './CardView';

interface StrategyGuideProps {
  rules?: TableRulesConfig;
  t: Record<string, string>;
}

const KICKER_PRESETS: { label: string; handA: Card[]; handB: Card[] }[] = [
  {
    label: 'Same Pair (9-9), Kicker Comparison',
    handA: [
      { id: '9S', rank: 9, suit: 'S' },
      { id: '9H', rank: 9, suit: 'H' },
      { id: 'KD', rank: 13, suit: 'D' },
      { id: 'QC', rank: 12, suit: 'C' },
      { id: '8S', rank: 8, suit: 'S' },
    ],
    handB: [
      { id: '9D', rank: 9, suit: 'D' },
      { id: '9C', rank: 9, suit: 'C' },
      { id: 'KS', rank: 13, suit: 'S' },
      { id: 'QH', rank: 12, suit: 'H' },
      { id: '7D', rank: 7, suit: 'D' },
    ],
  },
  {
    label: 'Same Two Pair (J-J & 4-4), 5th Card Kicker',
    handA: [
      { id: 'JS', rank: 11, suit: 'S' },
      { id: 'JH', rank: 11, suit: 'H' },
      { id: '4D', rank: 4, suit: 'D' },
      { id: '4C', rank: 4, suit: 'C' },
      { id: 'AS', rank: 14, suit: 'S' },
    ],
    handB: [
      { id: 'JD', rank: 11, suit: 'D' },
      { id: 'JC', rank: 11, suit: 'C' },
      { id: '4S', rank: 4, suit: 'S' },
      { id: '4H', rank: 4, suit: 'H' },
      { id: 'KH', rank: 13, suit: 'H' },
    ],
  },
];

export const StrategyGuide: FC<StrategyGuideProps> = ({
  rules = DEFAULT_TABLE_RULES,
  t,
}) => {
  const [presetIdx, setPresetIdx] = useState(0);
  const current = KICKER_PRESETS[presetIdx];
  const evalA = evaluate5CardHand(current.handA);
  const evalB = evaluate5CardHand(current.handB);
  const cmp = compareEvaluatedHands(evalA, evalB);

  const royaltyRows: { hand: string; combo: string; units: number }[] = [
    { hand: t.frontHand, combo: `${t.rank_3} (Sám Chi Đầu)`, units: rules.royalties.frontTrips },
    { hand: t.middleHand, combo: `${t.rank_6} (Cù Lũ Chi Giữa)`, units: rules.royalties.middleFullHouse },
    { hand: t.middleHand, combo: `${t.rank_7} (Tứ Quý Chi Giữa)`, units: rules.royalties.middleQuads },
    { hand: t.middleHand, combo: `${t.rank_8} (Thùng Phá Sảnh Giữa)`, units: rules.royalties.middleStraightFlush },
    { hand: t.backHand, combo: `${t.rank_7} (Tứ Quý Chi Cuối)`, units: rules.royalties.backQuads },
    { hand: t.backHand, combo: `${t.rank_8} (Thùng Phá Sảnh Cuối)`, units: rules.royalties.backStraightFlush },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 border border-emerald-500/40 rounded-xl p-6">
        <h2 className="text-lg font-bold text-emerald-400 mb-2">
          {t.goldenRuleTitle}
        </h2>
        <blockquote className="border-l-4 border-emerald-500 pl-4 py-1 my-3 text-base font-semibold text-white italic">
          {t.goldenRuleQuote}
        </blockquote>
        <p className="text-sm text-slate-300 leading-relaxed">{t.goldenRuleBody}</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5">
          {(['balanced', 'strong_back', 'strong_middle'] as const).map((style) => (
            <div
              key={style}
              className="bg-slate-950 border border-slate-800 rounded-lg p-4"
            >
              <div className="text-sm font-bold text-amber-300 mb-1">
                {t[`style_${style}`]}
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                {t[`style_${style}_desc`]}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 className="text-base font-bold text-white">{t.royaltyTitle}</h3>
          <span className="text-xs text-emerald-300 font-semibold">
            {t.scoopLabel}: +{rules.scoopUnitsPerOpponent}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase">
              <tr>
                <th className="p-2.5">Hand / Chi</th>
                <th className="p-2.5">Combination / Bộ Bài</th>
                <th className="p-2.5">Bonus / Thưởng</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {royaltyRows.map((row, idx) => (
                <tr key={idx}>
                  <td className="p-2.5 font-semibold">{row.hand}</td>
                  <td className="p-2.5">{row.combo}</td>
                  <td className="p-2.5 text-emerald-400 font-bold">+{row.units} Units</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <h3 className="text-base font-bold text-white">
            {t.kickerSimulatorTitle}
          </h3>
          <div className="flex gap-2">
            {KICKER_PRESETS.map((p, i) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setPresetIdx(i)}
                className={`px-2.5 py-1 rounded text-xs font-medium ${
                  presetIdx === i
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-800 text-slate-300'
                }`}
              >
                Case #{i + 1}
              </button>
            ))}
          </div>
        </div>
        <p className="text-xs text-slate-400 mb-4">{t.kickerDesc}</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            className={`p-4 rounded-lg border ${
              cmp > 0
                ? 'bg-emerald-950/30 border-emerald-500'
                : 'bg-slate-950 border-slate-800'
            }`}
          >
            <div className="flex justify-between text-xs font-bold mb-2">
              <span className="text-slate-200">{t.handA}</span>
              {cmp > 0 && <span className="text-emerald-400">{t.winner}</span>}
            </div>
            <div className="flex gap-1.5">
              {evalA.cards.map((c) => (
                <CardView key={c.id} card={c} size="sm" />
              ))}
            </div>
          </div>

          <div
            className={`p-4 rounded-lg border ${
              cmp < 0
                ? 'bg-emerald-950/30 border-emerald-500'
                : 'bg-slate-950 border-slate-800'
            }`}
          >
            <div className="flex justify-between text-xs font-bold mb-2">
              <span className="text-slate-200">{t.handB}</span>
              {cmp < 0 && <span className="text-emerald-400">{t.winner}</span>}
            </div>
            <div className="flex gap-1.5">
              {evalB.cards.map((c) => (
                <CardView key={c.id} card={c} size="sm" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
