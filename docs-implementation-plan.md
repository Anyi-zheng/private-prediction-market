# 2026-05-08 Private Prediction Market Implementation Plan

> **For Hermes:** Use `subagent-driven-development` skill to execute via Codex in small batches.

**Project root:** `/home/bre/projects/private-prediction-market`

## Architecture
- Separate standalone project
- Hardhat + Solidity contracts
- React/Vite frontend
- Zama/FHE integration for encrypted bet inputs
- Optional indexer later; MVP can read directly from chain/events

## Execution slices

### Slice 1 — project scaffold
- initialize package structure
- contracts/
- frontend/
- test/
- docs/
- basic readme

### Slice 2 — contract lifecycle
- `PredictionMarketManager.sol`
- market + bet structs
- create/open/close/cancel/resolve lifecycle
- lifecycle tests

### Slice 3 — encrypted bet flow
- encrypted side and amount
- placeBet
- public events without plaintext
- tests

### Slice 4 — settlement and claims
- resolver-only resolve
- claim payout
- refund on cancel
- tests

### Slice 5 — frontend MVP
- market list
- market detail
- create market page
- place bet form
- claim flow
- resolver page

### Slice 6 — demo readiness
- seed/demo script
- README runbook
- full local verification

## Gates
- compile passes
- lifecycle tests pass
- encrypted bet tests pass
- settlement tests pass
- frontend build passes
- local demo passes
