import { useMemo } from "react";
import { toUtf8Bytes } from "ethers";
import { useAccount } from "wagmi";
import ChainWriter from "./ChainWriter";
import {
  CHAIN_ID,
  CONTRACT_ADDRESS,
  EXPLORER_BASE_URL,
  IS_CHAIN_DEMO_READY,
  RPC_URL,
} from "../lib/contract";
import { resetDemoData, setAccount, useStore } from "../store";

interface DevPanelProps {
  open: boolean;
  onClose: () => void;
}

function shortAddress(value: string) {
  return value.length > 18 ? `${value.slice(0, 10)}...${value.slice(-6)}` : value;
}

function toDevEncryptedBytes(label: string, value: string): `0x${string}` {
  const bytes = toUtf8Bytes(`${label}:${value}`);
  return `0x${Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("")}`;
}

export default function DevPanel({ open, onClose }: DevPanelProps) {
  const account = useStore((s) => s.account);
  const markets = useStore((s) => s.markets);
  const bets = useStore((s) => s.bets);
  const { address, chainId, isConnected } = useAccount();
  const devResolver = address ?? account;
  const futureCloseTime = useMemo(
    () => BigInt(Math.floor(Date.now() / 1000) + 86400),
    [],
  );

  if (!open) return null;

  return (
    <aside className="dev-panel" aria-label="Developer tools">
      <div className="dev-panel-header">
        <div>
          <div className="eyebrow">Developer tools</div>
          <h2>Demo controls</h2>
        </div>
        <button className="ghost compact" onClick={onClose} aria-label="Close developer panel">
          Close
        </button>
      </div>

      <label>
        Account switcher
        <input
          value={account}
          onChange={(event) => setAccount(event.target.value)}
          spellCheck={false}
        />
      </label>
      <button className="secondary" onClick={resetDemoData}>
        Reset demo data
      </button>

      <div className="dev-section">
        <h3>Chain mode</h3>
        <dl className="dev-facts">
          <div>
            <dt>Current account</dt>
            <dd className="code">{account}</dd>
          </div>
          <div>
            <dt>Wallet</dt>
            <dd>{isConnected && address ? shortAddress(address) : "not connected"}</dd>
          </div>
          <div>
            <dt>Target chain</dt>
            <dd>{CHAIN_ID}</dd>
          </div>
          <div>
            <dt>Wallet chain</dt>
            <dd>{chainId ?? "not connected"}</dd>
          </div>
          <div>
            <dt>Contract</dt>
            <dd>
              {IS_CHAIN_DEMO_READY ? (
                <a
                  href={`${EXPLORER_BASE_URL}/address/${CONTRACT_ADDRESS}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  {shortAddress(CONTRACT_ADDRESS)}
                </a>
              ) : (
                "not deployed/configured"
              )}
            </dd>
          </div>
          <div>
            <dt>RPC</dt>
            <dd className="code">{RPC_URL}</dd>
          </div>
        </dl>
      </div>

      <div className="dev-section">
        <h3>ChainWriter actions</h3>
        <div className="dev-action-group">
          <div className="dev-action-title">Create</div>
          <ChainWriter
            kind="create"
            label="createMarket on testnet"
            className="secondary"
            args={[
              "Developer panel market",
              "Resolve from the developer panel.",
              futureCloseTime,
              devResolver,
            ]}
          />
        </div>
        {markets.map((market) => (
          <div className="dev-action-group" key={market.id}>
            <div className="dev-action-title">Market #{market.id}</div>
            <ChainWriter
              kind="open"
              label="openMarket on testnet"
              className="secondary"
              args={[BigInt(market.id)]}
            />
            <ChainWriter
              kind="close"
              label="closeMarket on testnet"
              className="secondary"
              args={[BigInt(market.id)]}
            />
            <ChainWriter
              kind="cancel"
              label="cancelMarket on testnet"
              className="danger"
              args={[BigInt(market.id)]}
            />
            <ChainWriter
              kind="resolve"
              label="resolve YES on testnet"
              args={[BigInt(market.id), true]}
            />
            <ChainWriter
              kind="resolve"
              label="resolve NO on testnet"
              className="secondary"
              args={[BigInt(market.id), false]}
            />
            <ChainWriter
              kind="bet"
              label="placeBet on testnet"
              className="secondary"
              args={[
                BigInt(market.id),
                toDevEncryptedBytes("side", "YES"),
                toDevEncryptedBytes("amount", "1"),
              ]}
            />
          </div>
        ))}
        {bets.map((bet) => (
          <div className="dev-action-group" key={bet.id}>
            <div className="dev-action-title">Bet #{bet.id}</div>
            <ChainWriter
              kind="claim"
              label="claim on testnet"
              args={[BigInt(bet.id)]}
            />
            <ChainWriter
              kind="refund"
              label="refund on testnet"
              className="secondary"
              args={[BigInt(bet.id)]}
            />
          </div>
        ))}
      </div>
    </aside>
  );
}
