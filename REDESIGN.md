# Frontend Redesign Spec

## Goal
Redesign the Private Prediction Market frontend to look like a real, polished prediction market product — not a demo scaffold. Remove all "demo" labeling while preserving the full demo flow functionality.

## Design System: impeccable.style Inspired

The design should follow the principles from impeccable.style:
- **Typography-first**: Strong hierarchy, intentional type scale, not default system fonts
- **Purposeful whitespace**: Let elements breathe, don't cram
- **Confidence in simplicity**: No decorative elements, no cards-on-cards
- **Functional beauty**: Every element serves a purpose

### Color Palette
```
Background: #0A0B0E (near-black)
Surface: #111318 (card bg)
Border: #1E2028 (subtle borders)
Text Primary: #E8E9ED
Text Secondary: #6B7084
Accent/CTA: #3B82F6 (bright blue)
Success: #22C55E (green for YES/Open)
Danger: #EF4444 (red for NO/Canceled)
Warning: #F59E0B (yellow for Closed)
Privacy Badge: #8B5CF6 (purple for FHE/encrypted elements)
```

### Typography
- Use Inter or system sans-serif with intentional scale:
  - H1: 24px/600
  - H2: 20px/600
  - H3: 16px/500
  - Body: 14px/400
  - Caption: 12px/400
- Monospace for addresses, hashes, encrypted data previews

## Pages to Redesign

### 1. App Shell (App.tsx)
**Current problem**: Title says "PRIVATE PREDICTION MARKET" with a long demo explanation paragraph. Right sidebar shows "demo account", "Reset demo data" button, chain mode details, RPC URL — all developer tools exposed to users.

**Changes needed**:
- Brand name: "Prediction Market" or just "ZamaPool" as logo text, NOT "PRIVATE PREDICTION MARKET"
- Remove the long demo explanation paragraph from header entirely
- Remove "demo account" label, the account input field, and "Reset demo data" button from the header
- Move account switching / reset into a hidden dev panel (press Ctrl+Shift+D to toggle)
- Keep nav: Markets, Create, My Bets — but remove "Resolver" from main nav (it's a special role)
- Wallet connection stays in header, clean and minimal
- Add a subtle privacy badge/indicator: "🔒 FHE Encrypted" as a small badge near the brand

### 2. Market List (MarketList.tsx) — the Home page
**Current problem**: Plain card list, no visual distinction between states, looks like a debug tool.

**Changes needed**:
- Each market card should feel like a real prediction market:
  - Question as the primary text (large, bold)
  - Status badge (colored pill): Open=green, Created=gray, Closed=yellow, Resolved=blue, Canceled=red
  - "Closes in Xd" as a countdown-style element
  - Number of bets shown (even if encrypted)
  - Outcome shown only when Resolved
  - Hover state on cards
- Empty state: clean illustration or icon, not just text
- Add a hero section at top: "Privacy-First Prediction Market" with brief tagline
- Below hero: the market list

### 3. Market Detail (MarketDetail.tsx)
**Current problem**: Shows raw fields, creator/resolver addresses visible, buttons say "(demo)", double buttons for demo+chain.

**Changes needed**:
- Remove "(demo)" from all button labels. Keep button text clean:
  - "Open market" (not "Open market (demo)")
  - "Close market" (not "Close market (demo)")
  - "Resolve YES" / "Resolve NO" (not "Resolve YES (demo)")
  - "Cancel" (not "Cancel (demo)")
- Remove the second row of ChainWriter buttons (the "on testnet" labeled ones). Keep only the primary action buttons.
- Don't show raw creator/resolver addresses by default. Show "Created by 0x1234…5678" as a small caption.
- Bets section: show bet count and "🔒 Encrypted" badge for each bet instead of raw `mock-fhe:*` strings
- Resolution rules shown as a collapsible section, not always visible

### 4. Create Market (CreateMarket.tsx)
**Current problem**: Says "Create demo market as 0x…", has both demo and chain buttons.

**Changes needed**:
- Single "Create Market" button (remove the dual demo/chain split)
- Remove the paragraph about demo mode vs chain mode
- Clean form layout with proper labels and placeholders
- Default resolver field to connected wallet address

### 5. Place Bet (PlaceBet.tsx)
**Current problem**: Says "Encrypt + submit demo bet", shows explanation about mock FHE.

**Changes needed**:
- Button text: "Place Bet" (not "Encrypt + submit demo bet")
- Remove the paragraph about "This MVP sends placeholder bytes"
- Show YES/NO as two large toggle buttons, not a dropdown
- Add a lock/encryption indicator near the submit button
- Amount input with clean styling

### 6. My Bets (MyBets.tsx)
**Current problem**: Shows "demo account" label, buttons say "Claim demo" / "Refund demo".

**Changes needed**:
- Remove "demo account" label
- Button text: "Claim" (not "Claim demo"), "Refund" (not "Refund demo")
- Show encrypted status with a badge, not raw mock-fhe strings
- Remove ChainWriter buttons, keep only primary action buttons

### 7. Resolver (Resolver.tsx)
**Current problem**: Every button says "(demo)", double buttons for demo+chain.

**Changes needed**:
- Remove "(demo)" from all button labels
- Remove ChainWriter buttons, keep only primary actions
- Show as "Resolver Panel" accessible from a link, not main nav

### 8. WalletPanel.tsx
**Current problem**: Shows "chain mode", target chain, contract address, RPC URL — all dev info.

**Changes needed**:
- Show only: Connect/Disconnect button + truncated address when connected
- Move chain/contract/RPC info into the hidden dev panel

### 9. styles.css
**Complete rewrite** following the design system above. Dark theme, intentional spacing, proper component styles.

## Technical Constraints
- Keep ALL existing functionality working. The demo flow (account switching, reset, etc.) must still work for the demo video.
- Keep the store.ts unchanged — no logic changes needed
- Keep ChainWriter.tsx component available but don't render it in the main UI (it stays accessible via the dev panel)
- Keep types.ts unchanged
- Keep lib/ unchanged
- React Router paths stay the same
- This is React 18 + Vite + plain CSS (no Tailwind). Keep it that way.
- Must pass `tsc -b && vite build` without errors

## Dev Panel (hidden by default)
Press Ctrl+Shift+D to toggle a floating panel showing:
- Account switcher input
- Reset demo data button
- Chain mode info (wallet, chain, contract, RPC)
- ChainWriter buttons for each action
- Current account address

## Files to modify
- `src/App.tsx` — shell redesign
- `src/styles.css` — complete visual overhaul
- `src/pages/MarketList.tsx` — market cards redesign
- `src/pages/MarketDetail.tsx` — detail page cleanup
- `src/pages/CreateMarket.tsx` — form cleanup
- `src/pages/PlaceBet.tsx` — betting UI redesign
- `src/pages/MyBets.tsx` — bets list cleanup
- `src/pages/Resolver.tsx` — resolver cleanup
- `src/components/WalletPanel.tsx` — minimal wallet UI
- NEW: `src/components/DevPanel.tsx` — hidden developer tools panel

## Files NOT to modify
- `src/store.ts`
- `src/types.ts`
- `src/lib/contract.ts`
- `src/lib/wagmi.ts`
- `src/components/ChainWriter.tsx` (keep as-is, import in DevPanel)
- `vite.config.ts`
- `package.json`
