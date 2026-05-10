export type MarketStatus =
  | "Created"
  | "Open"
  | "Closed"
  | "Canceled"
  | "Resolved";

export type DataSource = "demo" | "chain";

export interface Market {
  id: number;
  creator: string;
  resolver: string;
  question: string;
  resolutionRules: string;
  closeTime: number;
  status: MarketStatus;
  outcome: boolean | null;
  source?: DataSource;
  txHash?: string;
}

export interface Bet {
  id: number;
  marketId: number;
  bettor: string;
  encryptedSidePreview: string;
  encryptedAmountPreview: string;
  claimed: boolean;
  source?: DataSource;
  txHash?: string;
}
