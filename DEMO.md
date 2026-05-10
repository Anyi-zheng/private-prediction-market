# Private Prediction Market Demo Script

Demo URL: https://private-prediction-market-demo.vercel.app

## Positioning

This is a demo environment for validating the product loop of a privacy-preserving prediction market. The frontend uses local state only. Values shown as `mock-fhe:*` are placeholders for real Zama/FHE encryption, not production encryption.

## 3-Minute Demo Flow

### 1. Open market list

- Open the demo URL.
- Point out the top banner: this is demo UI, local state only, mock FHE placeholders.
- Show the existing open market.

Talk track:
> This product solves the information leak in prediction markets. Bet direction and amount should not be public before resolution. The MVP focuses on the privacy flow, not AMM/orderbook complexity.

### 2. Place a private bet

- Click the open market.
- Click `Place encrypted bet`.
- Select `YES` or `NO`.
- Enter amount, e.g. `10`.
- Click `Encrypt + submit bet`.
- Back on market detail, show the bet appears with `mock-fhe:*` side and amount.

Talk track:
> In the real Zama version, direction and amount are submitted as encrypted inputs. Other users can see that a bet exists, but cannot inspect the side or size.

### 3. Resolver closes and resolves

- In the account box, switch to resolver account:
  `0xResolver000000000000000000000000DemoAddr`
- Open the same market.
- Click `Close market`.
- Click `Resolve YES` or `Resolve NO`.

Talk track:
> The resolver provides the final outcome. Settlement can then happen without exposing all intermediate betting intent before resolution.

### 4. User claims

- Switch account back to:
  `0xYouDemoUser000000000000000000000000Acct`
- Go to `My Bets`.
- Click `Claim`.

Talk track:
> The user claims after resolution. In a production version, payout eligibility depends on encrypted bet data and outcome handling through FHEVM-compatible logic.

### 5. Create market flow

- Click `Create`.
- Fill question and rules.
- Keep resolver as demo resolver or set another address.
- Click create.

Talk track:
> Creator and resolver are separate roles. For MVP we keep binary markets only. No orderbook, no AMM, no secondary market. That keeps the demo focused and technically feasible.

## Key Product Claims

- Hidden bet direction and amount are meaningful for anti-copy-trading and anti-front-running.
- Binary market MVP is the right scope.
- Zama/FHE is product-relevant here because privacy is core, not cosmetic.

## Things Not To Claim Yet

- Do not claim this frontend is connected to chain.
- Do not claim `mock-fhe:*` is real encryption.
- Do not claim this is production-ready for live funds.
- Do not claim oracle decentralization exists.

## Next Engineering Slice

1. Add wallet/RPC integration.
2. Deploy contract to testnet.
3. Wire frontend reads/writes to contract.
4. Replace `mock-fhe:*` with real Zama/FHE input generation.
5. Add hosted demo data reset or fixture mode.
