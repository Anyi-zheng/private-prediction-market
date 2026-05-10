import { useCallback, useRef, useSyncExternalStore } from "react";
import type { Bet, Market, MarketStatus } from "./types";

interface State {
  account: string;
  markets: Market[];
  bets: Bet[];
}

export const DEMO_RESOLVER = "0xResolver000000000000000000000000DemoAddr";
export const DEMO_CREATOR = "0xCreator0000000000000000000000000DemoAddr";
export const DEMO_ACCOUNT = "0xYouDemoUser000000000000000000000000Acct";

function makeInitialMarkets(): Market[] {
  const now = Math.floor(Date.now() / 1000);
  return [
    {
      id: 0,
      creator: DEMO_CREATOR,
      resolver: DEMO_RESOLVER,
      question: "Will ETH close above $5,000 by 2026-12-31?",
      resolutionRules: "Resolves YES if CoinGecko ETH/USD close on 2026-12-31 UTC is > 5000.",
      closeTime: now - 60,
      status: "Open",
      outcome: null,
      source: "demo",
    },
    {
      id: 1,
      creator: DEMO_CREATOR,
      resolver: DEMO_RESOLVER,
      question: "Will the Zama testnet ship public mainnet by Q3 2026?",
      resolutionRules: "Resolves YES if Zama announces mainnet launch on official channels before 2026-09-30.",
      closeTime: now + 60 * 60 * 24 * 7,
      status: "Created",
      outcome: null,
      source: "demo",
    },
  ];
}

let state: State = {
  account: DEMO_ACCOUNT,
  markets: makeInitialMarkets(),
  bets: [],
};

const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

function setState(updater: (s: State) => State) {
  state = updater(state);
  emit();
}

export function getState(): State {
  return state;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function shallowEqual<T>(a: T, b: T): boolean {
  if (a === b) return true;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) return false;
    }
    return true;
  }
  if (
    a !== null && b !== null &&
    typeof a === "object" && typeof b === "object" &&
    !Array.isArray(a) && !Array.isArray(b)
  ) {
    const aKeys = Object.keys(a as object);
    const bKeys = Object.keys(b as object);
    if (aKeys.length !== bKeys.length) return false;
    for (const k of aKeys) {
      if ((a as Record<string, unknown>)[k] !== (b as Record<string, unknown>)[k]) return false;
    }
    return true;
  }
  return false;
}

export function useStore<T>(selector: (s: State) => T): T {
  const lastRef = useRef<{ selector: (s: State) => T; value: T } | null>(null);

  const getSnapshot = useCallback(() => {
    const next = selector(state);
    if (
      lastRef.current !== null &&
      lastRef.current.selector === selector
    ) {
      if (shallowEqual(lastRef.current.value, next)) {
        return lastRef.current.value;
      }
    }
    lastRef.current = { selector, value: next };
    return next;
  }, [selector]);

  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

export function setAccount(addr: string) {
  setState((s) => ({ ...s, account: addr }));
}

export function resetDemoData() {
  setState((s) => ({
    ...s,
    account: DEMO_ACCOUNT,
    markets: makeInitialMarkets(),
    bets: [],
  }));
}

function fakeEncrypt(label: string, value: string): string {
  let hash = 0;
  const input = `${label}:${value}:${Date.now()}`;
  for (let i = 0; i < input.length; i++) {
    hash = (hash * 31 + input.charCodeAt(i)) | 0;
  }
  const hex = (hash >>> 0).toString(16).padStart(8, "0");
  return `mock-fhe:${hex}`;
}

export function createMarket(input: {
  question: string;
  resolutionRules: string;
  closeTime: number;
  resolver: string;
  source?: "demo" | "chain";
  txHash?: string;
}): Market {
  if (!input.question.trim()) throw new Error("Question is required");
  if (!input.resolutionRules.trim()) throw new Error("Resolution rules are required");
  if (!input.resolver.trim()) throw new Error("Resolver is required");
  if (input.closeTime <= Math.floor(Date.now() / 1000)) throw new Error("Close time must be in the future");

  const id = state.markets.length;
  const market: Market = {
    id,
    creator: state.account,
    resolver: input.resolver,
    question: input.question,
    resolutionRules: input.resolutionRules,
    closeTime: input.closeTime,
    status: "Created",
    outcome: null,
    source: input.source ?? "demo",
    txHash: input.txHash,
  };
  setState((s) => ({ ...s, markets: [...s.markets, market] }));
  return market;
}

function updateMarket(id: number, patch: Partial<Market>) {
  setState((s) => ({
    ...s,
    markets: s.markets.map((m) => (m.id === id ? { ...m, ...patch } : m)),
  }));
}

export function openMarket(id: number) {
  const m = state.markets[id];
  if (!m) throw new Error("Market not found");
  if (m.status !== "Created") throw new Error(`Cannot open from status ${m.status}`);
  if (m.creator !== state.account) throw new Error("Only creator can open");
  updateMarket(id, { status: "Open" });
}

export function closeMarket(id: number) {
  const m = state.markets[id];
  if (!m) throw new Error("Market not found");
  if (m.status !== "Open") throw new Error(`Cannot close from status ${m.status}`);
  if (Math.floor(Date.now() / 1000) < m.closeTime) {
    throw new Error("Market cannot close before close time");
  }
  updateMarket(id, { status: "Closed" });
}

export function cancelMarket(id: number) {
  const m = state.markets[id];
  if (!m) throw new Error("Market not found");
  if (m.resolver !== state.account) throw new Error("Only resolver can cancel");
  if (!["Created", "Open", "Closed"].includes(m.status)) {
    throw new Error(`Cannot cancel from status ${m.status}`);
  }
  updateMarket(id, { status: "Canceled" });
}

export function resolveMarket(id: number, outcome: boolean) {
  const m = state.markets[id];
  if (!m) throw new Error("Market not found");
  if (m.resolver !== state.account) throw new Error("Only resolver can resolve");
  if (m.status !== "Closed") throw new Error(`Cannot resolve from status ${m.status}`);
  updateMarket(id, { status: "Resolved", outcome });
}

export function placeBet(input: {
  marketId: number;
  side: "YES" | "NO";
  amount: string;
  source?: "demo" | "chain";
  txHash?: string;
}): Bet {
  const m = state.markets[input.marketId];
  if (!m) throw new Error("Market not found");
  if (m.status !== "Open") throw new Error(`Market not open (status: ${m.status})`);
  if (!input.amount.trim()) throw new Error("Amount is required");
  const bet: Bet = {
    id: state.bets.length,
    marketId: input.marketId,
    bettor: state.account,
    encryptedSidePreview: fakeEncrypt("side", input.side),
    encryptedAmountPreview: fakeEncrypt("amount", input.amount),
    claimed: false,
    source: input.source ?? "demo",
    txHash: input.txHash,
  };
  setState((s) => ({ ...s, bets: [...s.bets, bet] }));
  return bet;
}

function updateBet(id: number, patch: Partial<Bet>) {
  setState((s) => ({
    ...s,
    bets: s.bets.map((b) => (b.id === id ? { ...b, ...patch } : b)),
  }));
}

export function claimBet(id: number) {
  const b = state.bets[id];
  if (!b) throw new Error("Bet not found");
  if (b.bettor !== state.account) throw new Error("Only the bettor can claim");
  if (b.claimed) throw new Error("Already claimed");
  const m = state.markets[b.marketId];
  if (m.status !== "Resolved") throw new Error("Market not resolved");
  updateBet(id, { claimed: true });
}

export function refundBet(id: number) {
  const b = state.bets[id];
  if (!b) throw new Error("Bet not found");
  if (b.bettor !== state.account) throw new Error("Only the bettor can refund");
  if (b.claimed) throw new Error("Already claimed/refunded");
  const m = state.markets[b.marketId];
  if (m.status !== "Canceled") throw new Error("Market not canceled");
  updateBet(id, { claimed: true });
}

export function statusBadge(status: MarketStatus): string {
  switch (status) {
    case "Created":
      return "·";
    case "Open":
      return "●";
    case "Closed":
      return "■";
    case "Canceled":
      return "✕";
    case "Resolved":
      return "✓";
    default: {
      const _exhaustive: never = status;
      return _exhaustive;
    }
  }
}
