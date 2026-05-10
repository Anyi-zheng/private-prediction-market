# Contracts

Solidity contract code for the standalone private prediction market MVP.

## Main Contract

- `PredictionMarketManager.sol`

Implemented MVP behavior:

- Create binary market
- Open/close/cancel/resolve lifecycle
- Place encrypted bets with ciphertext-style inputs
- Claim after resolved market
- Refund after canceled market

The current contract is an MVP scaffold for product validation. It is not production audited and still needs real Zama/FHEVM integration hardening before live funds.
