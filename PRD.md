# Private Prediction Market (Zama) PRD

> **For Hermes:** Use `superpowers` for design-first development. Use `multica-ops` for issue tracking and QA handoff.

**Project:** `/home/bre/projects/private-prediction-market`

**Goal:** Build a standalone privacy-preserving prediction market MVP using Zama/FHE, focused on hidden bet direction, verifiable settlement, and a clean demoable product loop.

## Product Positioning
- Not a Polymarket clone
- Not a research-heavy threshold decryption protocol
- A focused private-betting MVP for crypto-native teams and communities

## MVP Scope
- Binary markets only: YES / NO
- Create market
- Open / close / resolve / cancel lifecycle
- Hidden bet side and hidden bet amount
- Resolver-admin settlement
- Claim / refund flow
- Minimal web UI

## Non-goals
- Orderbook trading
- AMM pricing
- Secondary market
- Multi-outcome markets
- Decentralized oracle
- Mobile app

## Core User Flows
1. Creator creates a market with question, close time, and resolution rules.
2. User connects wallet and places encrypted bet.
3. Public UI shows market activity without revealing bet contents.
4. Resolver finalizes outcome.
5. Users claim payout or refund.

## Product Principles
- Keep FHE complexity behind the implementation boundary.
- Public UX must stay simple.
- Prefer explicit admin/oracle assumptions over fake decentralization.
- Ship the full lifecycle before adding sophistication.
