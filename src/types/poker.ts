export type Suit = 'S' | 'H' | 'D' | 'C'; // Spades, Hearts, Diamonds, Clubs

export interface Card {
  id: string;
  rank: number; // 2 to 14 (14 = Ace)
  suit: Suit;
}

export type HandRankCategory =
  | 0 // High Card
  | 1 // One Pair
  | 2 // Two Pair
  | 3 // Three of a Kind
  | 4 // Straight
  | 5 // Flush
  | 6 // Full House
  | 7 // Four of a Kind
  | 8; // Straight Flush

export interface EvaluatedHand {
  category: HandRankCategory;
  score: number; // Comparable numerical score within category
  kickers: number[];
  cards: Card[];
}

export type StrategyStyle = 'balanced' | 'strong_back' | 'strong_middle';

export interface TableRulesConfig {
  /**
   * Net base units against ONE opponent when winning all 3 hands (scoop).
   * Example: 3 = no extra scoop bonus (1+1+1), 6 = x2 / +3 scoop bonus (3+3).
   */
  scoopUnitsPerOpponent: number;
  /**
   * Net base units lost per opponent when fouling (Binh Lủng).
   */
  foulUnitsPerOpponent: number;
  royalties: {
    frontTrips: number;          // Three of a kind in Front
    middleFullHouse: number;     // Full House in Middle
    middleQuads: number;         // Four of a Kind in Middle
    middleStraightFlush: number; // Straight Flush in Middle
    backQuads: number;           // Four of a Kind in Back
    backStraightFlush: number;   // Straight Flush in Back
  };
}

export interface Arrangement {
  id: string;
  front: Card[]; // 3 cards
  middle: Card[]; // 5 cards
  back: Card[]; // 5 cards
  frontEval: EvaluatedHand;
  middleEval: EvaluatedHand;
  backEval: EvaluatedHand;
  isValid: boolean;
  style: StrategyStyle;
  ev: {
    frontWinRate: number;
    middleWinRate: number;
    backWinRate: number;
    expectedHandsWon: number; // Out of 9 vs 3 opponents
    baseUnits: number; // Net base units vs 3 opponents
    bonusUnits: number; // Special royalties vs 3 opponents
    totalEV: number; // Total expected units per round
  };
}

export type Language = 'en' | 'vi';
