import type {
  Arrangement,
  Card,
  EvaluatedHand,
  StrategyStyle,
  Suit,
  TableRulesConfig,
} from '../types/poker';

export const SUITS: Suit[] = ['S', 'H', 'D', 'C'];
export const RANKS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];

export const DEFAULT_TABLE_RULES: TableRulesConfig = {
  scoopUnitsPerOpponent: 6,
  foulUnitsPerOpponent: 6,
  royalties: {
    frontTrips: 3,
    middleFullHouse: 2,
    middleQuads: 8,
    middleStraightFlush: 10,
    backQuads: 4,
    backStraightFlush: 5,
  },
};

export function formatRank(rank: number): string {
  if (rank === 14) return 'A';
  if (rank === 13) return 'K';
  if (rank === 12) return 'Q';
  if (rank === 11) return 'J';
  return String(rank);
}

export function createFullDeck(): Card[] {
  const deck: Card[] = [];
  for (const rank of RANKS) {
    for (const suit of SUITS) {
      deck.push({ id: `${rank}${suit}`, rank, suit });
    }
  }
  return deck;
}

/**
 * Evaluates a 3-card Front hand
 */
export function evaluate3CardHand(cards: Card[]): EvaluatedHand {
  const sorted = [...cards].sort((a, b) => b.rank - a.rank);
  const r = sorted.map((c) => c.rank);

  if (r[0] === r[1] && r[1] === r[2]) {
    return {
      category: 3,
      score: 3_000_000 + r[0] * 10000,
      kickers: [r[0]],
      cards: sorted,
    };
  }

  if (r[0] === r[1]) {
    return {
      category: 1,
      score: 1_000_000 + r[0] * 10000 + r[2] * 100,
      kickers: [r[0], r[2]],
      cards: sorted,
    };
  }
  if (r[1] === r[2]) {
    return {
      category: 1,
      score: 1_000_000 + r[1] * 10000 + r[0] * 100,
      kickers: [r[1], r[0]],
      cards: sorted,
    };
  }

  return {
    category: 0,
    score: r[0] * 10000 + r[1] * 100 + r[2],
    kickers: r,
    cards: sorted,
  };
}

/**
 * Evaluates a 5-card Middle or Back hand
 */
export function evaluate5CardHand(cards: Card[]): EvaluatedHand {
  const sorted = [...cards].sort((a, b) => b.rank - a.rank);
  const r = sorted.map((c) => c.rank);
  const isFlush = sorted.every((c) => c.suit === sorted[0].suit);

  let isStraight = false;
  let straightHigh = r[0];
  const uniqueRanks = Array.from(new Set(r));
  if (uniqueRanks.length === 5) {
    if (r[0] - r[4] === 4) {
      isStraight = true;
      straightHigh = r[0];
    } else if (
      r[0] === 14 &&
      r[1] === 5 &&
      r[2] === 4 &&
      r[3] === 3 &&
      r[4] === 2
    ) {
      isStraight = true;
      straightHigh = 5;
    }
  }

  const counts = new Map<number, number>();
  for (const rank of r) {
    counts.set(rank, (counts.get(rank) || 0) + 1);
  }
  const groups = Array.from(counts.entries()).sort((a, b) => {
    if (b[1] !== a[1]) return b[1] - a[1];
    return b[0] - a[0];
  });

  const encodeKickers = (vals: number[]) =>
    vals.reduce((acc, v, idx) => acc + v * Math.pow(15, 4 - idx), 0);

  if (isStraight && isFlush) {
    return {
      category: 8,
      score: 8_000_000 + straightHigh,
      kickers: [straightHigh],
      cards: sorted,
    };
  }

  if (groups[0][1] === 4) {
    const quad = groups[0][0];
    const kicker = groups[1][0];
    return {
      category: 7,
      score: 7_000_000 + encodeKickers([quad, kicker]),
      kickers: [quad, kicker],
      cards: sorted,
    };
  }

  if (groups[0][1] === 3 && groups[1][1] === 2) {
    const trips = groups[0][0];
    const pair = groups[1][0];
    return {
      category: 6,
      score: 6_000_000 + encodeKickers([trips, pair]),
      kickers: [trips, pair],
      cards: sorted,
    };
  }

  if (isFlush) {
    return {
      category: 5,
      score: 5_000_000 + encodeKickers(r),
      kickers: r,
      cards: sorted,
    };
  }

  if (isStraight) {
    return {
      category: 4,
      score: 4_000_000 + straightHigh,
      kickers: [straightHigh],
      cards: sorted,
    };
  }

  if (groups[0][1] === 3) {
    const trips = groups[0][0];
    const kickers = groups.slice(1).map((g) => g[0]);
    return {
      category: 3,
      score: 3_000_000 + encodeKickers([trips, ...kickers]),
      kickers: [trips, ...kickers],
      cards: sorted,
    };
  }

  if (groups[0][1] === 2 && groups[1][1] === 2) {
    const highPair = groups[0][0];
    const lowPair = groups[1][0];
    const kicker = groups[2][0];
    return {
      category: 2,
      score: 2_000_000 + encodeKickers([highPair, lowPair, kicker]),
      kickers: [highPair, lowPair, kicker],
      cards: sorted,
    };
  }

  if (groups[0][1] === 2) {
    const pair = groups[0][0];
    const kickers = groups.slice(1).map((g) => g[0]);
    return {
      category: 1,
      score: 1_000_000 + encodeKickers([pair, ...kickers]),
      kickers: [pair, ...kickers],
      cards: sorted,
    };
  }

  return {
    category: 0,
    score: encodeKickers(r),
    kickers: r,
    cards: sorted,
  };
}

export function compareEvaluatedHands(a: EvaluatedHand, b: EvaluatedHand): number {
  if (a.category !== b.category) {
    return a.category > b.category ? 1 : -1;
  }
  for (let i = 0; i < Math.min(a.kickers.length, b.kickers.length); i++) {
    if (a.kickers[i] !== b.kickers[i]) {
      return a.kickers[i] > b.kickers[i] ? 1 : -1;
    }
  }
  return 0;
}

export function isArrangementValid(
  front: EvaluatedHand,
  middle: EvaluatedHand,
  back: EvaluatedHand
): boolean {
  return (
    compareEvaluatedHands(front, middle) <= 0 &&
    compareEvaluatedHands(middle, back) <= 0
  );
}

/**
 * Special royalty units earned when winning a specific hand under active table rules
 */
export function getHandRoyaltyBonus(
  position: 'front' | 'middle' | 'back',
  evalHand: EvaluatedHand,
  rules: TableRulesConfig = DEFAULT_TABLE_RULES
): number {
  const r = rules.royalties;
  if (position === 'front') {
    if (evalHand.category === 3) return r.frontTrips;
  }
  if (position === 'middle') {
    if (evalHand.category === 6) return r.middleFullHouse;
    if (evalHand.category === 7) return r.middleQuads;
    if (evalHand.category === 8) return r.middleStraightFlush;
  }
  if (position === 'back') {
    if (evalHand.category === 7) return r.backQuads;
    if (evalHand.category === 8) return r.backStraightFlush;
  }
  return 0;
}

export function classifyStrategyStyle(
  front: EvaluatedHand,
  middle: EvaluatedHand,
  back: EvaluatedHand
): StrategyStyle {
  if (middle.category >= 4 && back.category - middle.category <= 2) {
    return 'strong_middle';
  }
  if (back.category >= 6 && front.category === 0) {
    return 'strong_back';
  }
  return 'balanced';
}

/**
 * Runs Monte Carlo simulation against 3 opponents using customizable table rules
 */
export function simulateArrangementEV(
  front: EvaluatedHand,
  middle: EvaluatedHand,
  back: EvaluatedHand,
  all13Cards: Card[],
  iterations = 600,
  rules: TableRulesConfig = DEFAULT_TABLE_RULES
): Arrangement['ev'] {
  if (!isArrangementValid(front, middle, back)) {
    return {
      frontWinRate: 0,
      middleWinRate: 0,
      backWinRate: 0,
      expectedHandsWon: 0,
      baseUnits: -rules.foulUnitsPerOpponent * 3,
      bonusUnits: 0,
      totalEV: -rules.foulUnitsPerOpponent * 3,
    };
  }

  const usedIds = new Set(all13Cards.map((c) => c.id));
  const remainingDeck = createFullDeck().filter((c) => !usedIds.has(c.id));

  let frontWins = 0;
  let middleWins = 0;
  let backWins = 0;
  let totalBaseUnits = 0;
  let totalBonusUnits = 0;
  const totalComparisons = iterations * 3;

  const frontBonus = getHandRoyaltyBonus('front', front, rules);
  const middleBonus = getHandRoyaltyBonus('middle', middle, rules);
  const backBonus = getHandRoyaltyBonus('back', back, rules);

  for (let iter = 0; iter < iterations; iter++) {
    const pool = [...remainingDeck];
    for (let i = 0; i < 39; i++) {
      const j = i + Math.floor(Math.random() * (pool.length - i));
      const tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }

    for (let opp = 0; opp < 3; opp++) {
      const oppCards = pool.slice(opp * 13, (opp + 1) * 13);
      const oppSet = buildHeuristicOpponentHand(oppCards);

      const resF = compareEvaluatedHands(front, oppSet.front);
      const resM = compareEvaluatedHands(middle, oppSet.middle);
      const resB = compareEvaluatedHands(back, oppSet.back);

      if (resF > 0) {
        frontWins++;
        totalBonusUnits += frontBonus;
      } else if (resF < 0) {
        totalBonusUnits -= getHandRoyaltyBonus('front', oppSet.front, rules);
      }

      if (resM > 0) {
        middleWins++;
        totalBonusUnits += middleBonus;
      } else if (resM < 0) {
        totalBonusUnits -= getHandRoyaltyBonus('middle', oppSet.middle, rules);
      }

      if (resB > 0) {
        backWins++;
        totalBonusUnits += backBonus;
      } else if (resB < 0) {
        totalBonusUnits -= getHandRoyaltyBonus('back', oppSet.back, rules);
      }

      const netHands = resF + resM + resB;
      if (netHands === 3) {
        totalBaseUnits += rules.scoopUnitsPerOpponent;
      } else if (netHands === -3) {
        totalBaseUnits -= rules.scoopUnitsPerOpponent;
      } else {
        totalBaseUnits += netHands;
      }
    }
  }

  const frontWinRate = frontWins / totalComparisons;
  const middleWinRate = middleWins / totalComparisons;
  const backWinRate = backWins / totalComparisons;
  const expectedHandsWon = (frontWinRate + middleWinRate + backWinRate) * 3;
  const baseUnits = totalBaseUnits / iterations;
  const bonusUnits = totalBonusUnits / iterations;

  return {
    frontWinRate,
    middleWinRate,
    backWinRate,
    expectedHandsWon,
    baseUnits,
    bonusUnits,
    totalEV: baseUnits + bonusUnits,
  };
}

function buildHeuristicOpponentHand(cards: Card[]): {
  front: EvaluatedHand;
  middle: EvaluatedHand;
  back: EvaluatedHand;
} {
  const sorted = [...cards].sort((a, b) => b.rank - a.rank);
  let bestScore = -Infinity;
  let bestSet = {
    front: evaluate3CardHand(sorted.slice(10, 13)),
    middle: evaluate5CardHand(sorted.slice(5, 10)),
    back: evaluate5CardHand(sorted.slice(0, 5)),
  };

  for (let attempt = 0; attempt < 18; attempt++) {
    const shuffled = [...sorted];
    if (attempt > 0) {
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
    }
    const f = evaluate3CardHand(shuffled.slice(0, 3));
    const m = evaluate5CardHand(shuffled.slice(3, 8));
    const b = evaluate5CardHand(shuffled.slice(8, 13));
    if (isArrangementValid(f, m, b)) {
      const hScore = f.score * 1.35 + m.score * 1.15 + b.score;
      if (hScore > bestScore) {
        bestScore = hScore;
        bestSet = { front: f, middle: m, back: b };
      }
    }
  }

  return bestSet;
}

export function solveAllArrangements(
  cards13: Card[],
  rules: TableRulesConfig = DEFAULT_TABLE_RULES
): Arrangement[] {
  if (cards13.length !== 13) return [];

  const sorted = [...cards13].sort(
    (a, b) => b.rank - a.rank || a.suit.localeCompare(b.suit)
  );
  const seenKeys = new Set<string>();
  const candidates: Omit<Arrangement, 'ev'>[] = [];

  for (let i = 0; i < 11; i++) {
    for (let j = i + 1; j < 12; j++) {
      for (let k = j + 1; k < 13; k++) {
        const front = [sorted[i], sorted[j], sorted[k]];
        const frontEval = evaluate3CardHand(front);

        const rem10: Card[] = [];
        for (let idx = 0; idx < 13; idx++) {
          if (idx !== i && idx !== j && idx !== k) rem10.push(sorted[idx]);
        }

        for (let a = 0; a < 6; a++) {
          for (let b = a + 1; b < 7; b++) {
            for (let c = b + 1; c < 8; c++) {
              for (let d = c + 1; d < 9; d++) {
                for (let e = d + 1; e < 10; e++) {
                  const middle = [rem10[a], rem10[b], rem10[c], rem10[d], rem10[e]];
                  const middleEval = evaluate5CardHand(middle);

                  if (compareEvaluatedHands(frontEval, middleEval) > 0) continue;

                  const back: Card[] = [];
                  for (let idx = 0; idx < 10; idx++) {
                    if (idx !== a && idx !== b && idx !== c && idx !== d && idx !== e) {
                      back.push(rem10[idx]);
                    }
                  }
                  const backEval = evaluate5CardHand(back);

                  if (compareEvaluatedHands(middleEval, backEval) > 0) continue;

                  const key = `${frontEval.score}|${middleEval.score}|${backEval.score}`;
                  if (seenKeys.has(key)) continue;
                  seenKeys.add(key);

                  candidates.push({
                    id: key,
                    front: frontEval.cards,
                    middle: middleEval.cards,
                    back: backEval.cards,
                    frontEval,
                    middleEval,
                    backEval,
                    isValid: true,
                    style: classifyStrategyStyle(frontEval, middleEval, backEval),
                  });
                }
              }
            }
          }
        }
      }
    }
  }

  candidates.sort((a, b) => {
    const scoreA =
      a.frontEval.category * 1.4 +
      a.middleEval.category * 1.2 +
      a.backEval.category +
      (a.frontEval.score + a.middleEval.score + a.backEval.score) / 1e7;
    const scoreB =
      b.frontEval.category * 1.4 +
      b.middleEval.category * 1.2 +
      b.backEval.category +
      (b.frontEval.score + b.middleEval.score + b.backEval.score) / 1e7;
    return scoreB - scoreA;
  });

  const topBalanced = candidates.filter((c) => c.style === 'balanced').slice(0, 12);
  const topStrongBack = candidates.filter((c) => c.style === 'strong_back').slice(0, 6);
  const topStrongMid = candidates.filter((c) => c.style === 'strong_middle').slice(0, 6);

  const selectedMap = new Map<string, Omit<Arrangement, 'ev'>>();
  [...topBalanced, ...topStrongBack, ...topStrongMid].forEach((c) =>
    selectedMap.set(c.id, c)
  );

  const results: Arrangement[] = Array.from(selectedMap.values()).map((cand) => ({
    ...cand,
    ev: simulateArrangementEV(
      cand.frontEval,
      cand.middleEval,
      cand.backEval,
      cards13,
      500,
      rules
    ),
  }));

  results.sort((a, b) => b.ev.totalEV - a.ev.totalEV);
  return results;
}
