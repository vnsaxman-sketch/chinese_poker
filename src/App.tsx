import { useMemo, useState } from 'react';
import { ArrangementList } from './components/ArrangementList';
import { CardView } from './components/CardView';
import { DeckPicker } from './components/DeckPicker';
import { ManualSandbox } from './components/ManualSandbox';
import { RulesModal } from './components/RulesModal';
import { StrategyGuide } from './components/StrategyGuide';
import { TRANSLATIONS } from './data/translations';
import type { Arrangement, Card, Language, TableRulesConfig } from './types/poker';
import {
  createFullDeck,
  DEFAULT_TABLE_RULES,
  solveAllArrangements,
} from './utils/pokerEngine';

export function App() {
  const [lang, setLang] = useState<Language>('en');
  const [activeTab, setActiveTab] = useState<'solver' | 'sandbox' | 'guide'>('solver');
  const [selectedCards, setSelectedCards] = useState<Card[]>([]);
  const [arrangements, setArrangements] = useState<Arrangement[]>([]);
  const [isSolving, setIsSolving] = useState(false);
  const [rules, setRules] = useState<TableRulesConfig>(DEFAULT_TABLE_RULES);
  const [isRulesOpen, setIsRulesOpen] = useState(false);

  const t = TRANSLATIONS[lang];

  const handleToggleCard = (card: Card) => {
    setArrangements([]);
    setSelectedCards((prev) => {
      const exists = prev.some((c) => c.id === card.id);
      if (exists) return prev.filter((c) => c.id !== card.id);
      if (prev.length >= 13) return prev;
      return [...prev, card];
    });
  };

  const handleDealRandom = () => {
    const deck = createFullDeck();
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    const hand13 = deck.slice(0, 13).sort((a, b) => b.rank - a.rank);
    setSelectedCards(hand13);
    runSolver(hand13, rules);
  };

  const runSolver = (cardsToSolve: Card[], activeRules: TableRulesConfig) => {
    if (cardsToSolve.length !== 13) return;
    setIsSolving(true);
    setTimeout(() => {
      const solved = solveAllArrangements(cardsToSolve, activeRules);
      setArrangements(solved);
      setIsSolving(false);
    }, 20);
  };

  const handleSaveRules = (nextRules: TableRulesConfig) => {
    setRules(nextRules);
    if (selectedCards.length === 13) {
      runSolver(selectedCards, nextRules);
    }
  };

  const sortedSelected = useMemo(
    () => [...selectedCards].sort((a, b) => b.rank - a.rank),
    [selectedCards]
  );

  return (
    <div className="min-h-screen bg-slate-350 text-slate-100 font-sans">
      <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-emerald-400 tracking-tight">
              {t.appTitle}
            </h1>
	    <p className="text-xs font-bold text-slate-400">{t.appSubtitle1}</p>
	    <br/>
            <p className="text-xs text-slate-400">{t.appSubtitle}</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsRulesOpen(true)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/40 transition"
            >
              {t.rulesBtn} (+{rules.scoopUnitsPerOpponent} Scoop)
            </button>

            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-3 py-1 rounded-md text-xs font-bold transition ${
                  lang === 'en'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('vi')}
                className={`px-3 py-1 rounded-md text-xs font-bold transition ${
                  lang === 'vi'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                VI
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-slate-200">
                {t.selectedCount}:
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                  selectedCards.length === 13
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                }`}
              >
                {selectedCards.length} / 13
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleDealRandom}
                className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 transition"
              >
                {t.dealRandom}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedCards([]);
                  setArrangements([]);
                }}
                className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-950/60 text-xs font-semibold text-slate-300 hover:text-rose-300 border border-slate-700 transition"
              >
                {t.clearAll}
              </button>
              <button
                type="button"
                disabled={selectedCards.length !== 13 || isSolving}
                onClick={() => runSolver(selectedCards, rules)}
                className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-xs font-bold text-white shadow transition"
              >
                {isSolving ? t.solving : t.solveBtn}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 min-h-[4.25rem] bg-slate-950 p-3 rounded-lg border border-slate-800">
            {sortedSelected.map((card) => (
              <CardView
                key={card.id}
                card={card}
                onClick={() => handleToggleCard(card)}
              />
            ))}
          </div>

          <DeckPicker
            selectedCards={selectedCards}
            onToggleCard={handleToggleCard}
            title={t.deckTitle}
          />
        </section>

        <div className="flex gap-2 border-b border-slate-800 pb-2">
          {(
            [
              { id: 'solver', label: t.tabSolver },
              { id: 'sandbox', label: t.tabSandbox },
              { id: 'guide', label: t.tabGuide },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition ${
                activeTab === tab.id
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'solver' && (
          <ArrangementList arrangements={arrangements} t={t} />
        )}
        {activeTab === 'sandbox' && (
          <ManualSandbox
            cards13={sortedSelected}
            bestArrangement={arrangements[0]}
            rules={rules}
            t={t}
          />
        )}
        {activeTab === 'guide' && <StrategyGuide rules={rules} t={t} />}
      </main>

      <RulesModal
        isOpen={isRulesOpen}
        rules={rules}
        onClose={() => setIsRulesOpen(false)}
        onSave={handleSaveRules}
        t={t}
      />
    </div>
  );
}

export default App;

