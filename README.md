# Private Prediction Market

Standalone Zama/FHE private prediction market MVP.

## Source of Truth

- [PRD.md](./PRD.md)
- [docs-implementation-plan.md](./docs-implementation-plan.md)
- [DEMO.md](./DEMO.md)

## Current Scope

This repo contains a demoable MVP with both local demo mode and live Sepolia testnet integration:

- Hardhat Solidity contract for binary markets
- Lifecycle tests for create/open/close/cancel/resolve
- Encrypted bet interface scaffold using FHE-style ciphertext inputs
- Claim/refund settlement paths
- React/Vite frontend with dual-mode operation:
  - **Demo mode**: Local in-memory state, instant validation
  - **Chain mode**: MetaMask wallet connect, real on-chain tx submission to Sepolia
- One-click "Reset demo data" button

## Deployed Contract

- **Network**: Sepolia (11155111)
- **Address**: `0xe1D1d2C084848DC56B253C825F0368a2731c142F`
- **Explorer**: https://sepolia.etherscan.io/address/0xe1D1d2C084848DC56B253C825F0368a2731c142F
- **Deployer**: `0x06DB189F86454d64094e6001Bf0e03d57C47D48D`

## Live Demo

- **URL**: https://private-prediction-market-demo.vercel.app
- Frontend defaults to demo mode (local state)
- Click "Connect wallet" to switch to chain mode (requires MetaMask + Sepolia ETH)

## Structure

- `contracts/` - Solidity contracts. Main: `PredictionMarketManager.sol`
- `test/` - Hardhat tests (14 passing)
- `frontend/` - React/Vite frontend with wagmi wallet integration
- `scripts/` - Deploy script (`deploy.ts`)
- `PRD.md` - Product requirements
- `DEMO.md` - Demo script for presentations

## Stack

- Hardhat + Solidity 0.8.24
- React/Vite + wagmi + viem (wallet & contract interaction)
- Zama/FHEVM-oriented encrypted input interfaces

## Commands

```bash
# Install
npm install
npm --prefix frontend install

# Test
npm test

# Build frontend
npm --prefix frontend run build

# Deploy contract to Sepolia (requires .env with SEPOLIA_PRIVATE_KEY)
npx hardhat run scripts/deploy.ts --network sepolia

# Deploy frontend
cd frontend && npx vercel --prod --token "$VERCEL_TOKEN"
```

## Frontend Environment

Create `frontend/.env`:

```
VITE_CONTRACT_ADDRESS=0xe1D1d2C084848DC56B253C825F0368a2731c142F
VITE_CHAIN_ID=11155111
VITE_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com
VITE_EXPLORER_BASE_URL=https://sepolia.etherscan.io
```

## Architecture

```
User → React Frontend (Vite)
  ├── Demo mode → Local state (store.ts)
  └── Chain mode → MetaMask → wagmi → Sepolia RPC → PredictionMarketManager.sol
```

Each page has parallel buttons: "xxx (demo)" for local state, "xxx on testnet" for on-chain tx. Chain transactions show tx hash with Etherscan link.

## MVP Limitations

- Binary markets only
- No AMM, orderbook, secondary trading, or oracle integration
- FHE encryption is simulated (placeholder bytes); real Zama FHE requires fhevm gateway/relayer integration
- Frontend demo state resets on refresh; chain state is persistent on Sepolia
