import { useEffect, useState, type FC } from 'react';
import type { TableRulesConfig } from '../types/poker';
import { DEFAULT_TABLE_RULES } from '../utils/pokerEngine';

interface RulesModalProps {
  isOpen: boolean;
  rules: TableRulesConfig;
  onClose: () => void;
  onSave: (nextRules: TableRulesConfig) => void;
  t: Record<string, string>;
}

const PRESETS: { key: string; labelKey: string; config: TableRulesConfig }[] = [
  {
    key: 'standard',
    labelKey: 'presetStandard',
    config: DEFAULT_TABLE_RULES,
  },
  {
    key: 'flat3',
    labelKey: 'presetFlat3',
    config: {
      scoopUnitsPerOpponent: 3,
      foulUnitsPerOpponent: 3,
      royalties: {
        frontTrips: 3,
        middleFullHouse: 2,
        middleQuads: 8,
        middleStraightFlush: 10,
        backQuads: 4,
        backStraightFlush: 5,
      },
    },
  },
  {
    key: 'highAction',
    labelKey: 'presetHighAction',
    config: {
      scoopUnitsPerOpponent: 12,
      foulUnitsPerOpponent: 12,
      royalties: {
        frontTrips: 5,
        middleFullHouse: 4,
        middleQuads: 16,
        middleStraightFlush: 20,
        backQuads: 8,
        backStraightFlush: 10,
      },
    },
  },
];

export const RulesModal: FC<RulesModalProps> = ({
  isOpen,
  rules,
  onClose,
  onSave,
  t,
}) => {
  const [draft, setDraft] = useState<TableRulesConfig>(rules);

  useEffect(() => {
    if (isOpen) setDraft(rules);
  }, [isOpen, rules]);

  if (!isOpen) return null;

  const setNumField = (
    field: 'scoopUnitsPerOpponent' | 'foulUnitsPerOpponent',
    val: string
  ) => {
    const parsed = Number(val);
    setDraft((prev) => ({
      ...prev,
      [field]: Number.isFinite(parsed) ? Math.max(0, parsed) : 0,
    }));
  };

  const setRoyaltyField = (
    key: keyof TableRulesConfig['royalties'],
    val: string
  ) => {
    const parsed = Number(val);
    setDraft((prev) => ({
      ...prev,
      royalties: {
        ...prev.royalties,
        [key]: Number.isFinite(parsed) ? Math.max(0, parsed) : 0,
      },
    }));
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-xl w-full p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="text-base sm:text-lg font-bold text-emerald-400">
            {t.rulesModalTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-xs px-2.5 py-1 rounded bg-slate-800 text-slate-300 hover:text-white"
          >
            {t.closeModal}
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => setDraft(p.config)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
            >
              {t[p.labelKey]}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-300">
              {t.scoopLabel}
            </span>
            <input
              type="number"
              min={0}
              step={0.5}
              value={draft.scoopUnitsPerOpponent}
              onChange={(e) => setNumField('scoopUnitsPerOpponent', e.target.value)}
              className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-300">
              {t.foulLabel}
            </span>
            <input
              type="number"
              min={0}
              step={0.5}
              value={draft.foulUnitsPerOpponent}
              onChange={(e) => setNumField('foulUnitsPerOpponent', e.target.value)}
              className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
          </label>
        </div>

        <div className="space-y-3 pt-2 border-t border-slate-800">
          <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
            {t.royaltyTitle}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {(
              [
                ['frontTrips', `${t.frontHand} — ${t.rank_3}`],
                ['middleFullHouse', `${t.middleHand} — ${t.rank_6}`],
                ['middleQuads', `${t.middleHand} — ${t.rank_7}`],
                ['middleStraightFlush', `${t.middleHand} — ${t.rank_8}`],
                ['backQuads', `${t.backHand} — ${t.rank_7}`],
                ['backStraightFlush', `${t.backHand} — ${t.rank_8}`],
              ] as const
            ).map(([key, label]) => (
              <label
                key={key}
                className="flex items-center justify-between gap-3 bg-slate-950 p-2.5 rounded-lg border border-slate-800"
              >
                <span className="text-slate-300 font-medium">{label}</span>
                <input
                  type="number"
                  min={0}
                  step={0.5}
                  value={draft.royalties[key]}
                  onChange={(e) => setRoyaltyField(key, e.target.value)}
                  className="w-20 rounded bg-slate-900 border border-slate-700 px-2 py-1 text-right text-sm font-bold text-emerald-400 focus:border-emerald-500 focus:outline-none"
                />
              </label>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-800">
          <button
            type="button"
            onClick={() => setDraft(DEFAULT_TABLE_RULES)}
            className="px-3 py-2 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300"
          >
            {t.resetDefaults}
          </button>
          <button
            type="button"
            onClick={() => {
              onSave(draft);
              onClose();
            }}
            className="px-4 py-2 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow"
          >
            {t.saveRules}
          </button>
        </div>
      </div>
    </div>
  );
};
