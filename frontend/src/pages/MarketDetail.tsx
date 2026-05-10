import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  cancelMarket,
  closeMarket,
  openMarket,
  resolveMarket,
  useStore,
} from "../store";

export default function MarketDetail() {
  const { id } = useParams();
  const marketId = Number(id);
  const navigate = useNavigate();
  const market = useStore((s) => s.markets.find((m) => m.id === marketId));
  const bets = useStore((s) => s.bets.filter((b) => b.marketId === marketId));
  const account = useStore((s) => s.account);
  const [error, setError] = useState<string | null>(null);

  if (!market) {
    return <div className="empty">Market #{id} not found.</div>;
  }

  const isCreator = market.creator === account;
  const isResolver = market.resolver === account;
  const closeDate = new Date(market.closeTime * 1000);

  const tryAction = (fn: () => void) => {
    setError(null);
    try {
      fn();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div className="page-stack">
      <div className="detail-shell">
        <div className="detail-header">
          <div>
            <div className="detail-kicker">
              <span>Market #{market.id}</span>
              <span className={`status status-${market.status}`}>{market.status}</span>
              {market.source === "chain" && <span className="status">Chain</span>}
            </div>
            <h1>{market.question}</h1>
            <p className="caption">
              Created by {market.creator.slice(0, 6)}...{market.creator.slice(-4)}
            </p>
          </div>
          <div className="detail-stat">
            <span>Closes</span>
            <strong>{closeDate.toLocaleDateString()}</strong>
            <small>{closeDate.toLocaleTimeString()}</small>
          </div>
        </div>

        <div className="detail-grid">
          <div>
            <span className="stat-label">Encrypted bets</span>
            <strong>{bets.length}</strong>
          </div>
          <div>
            <span className="stat-label">Resolver</span>
            <strong>{market.resolver.slice(0, 6)}...{market.resolver.slice(-4)}</strong>
          </div>
          <div>
            <span className="stat-label">Privacy</span>
            <strong>FHE encrypted</strong>
          </div>
        </div>

        {market.status === "Resolved" && (
          <div className="outcome-banner">
            Outcome <strong>{market.outcome ? "YES" : "NO"}</strong>
          </div>
        )}
        {market.txHash && (
          <div className="caption">
            Created tx: <span className="code">{market.txHash.slice(0, 10)}...{market.txHash.slice(-6)}</span>
          </div>
        )}

        <details className="rules-panel">
          <summary>Resolution rules</summary>
          <p>{market.resolutionRules}</p>
        </details>

        <div className="row action-row">
          {market.status === "Open" && (
            <button onClick={() => navigate(`/markets/${market.id}/bet`)}>
              Place Bet
            </button>
          )}
          {isCreator && market.status === "Created" && (
            <button
              className="secondary"
              onClick={() => tryAction(() => openMarket(market.id))}
            >
              Open market
            </button>
          )}
          {market.status === "Open" && (
            <button
              className="secondary"
              onClick={() => tryAction(() => closeMarket(market.id))}
            >
              Close market
            </button>
          )}
          {isResolver &&
            ["Created", "Open", "Closed"].includes(market.status) && (
              <button
                className="danger"
                onClick={() => tryAction(() => cancelMarket(market.id))}
              >
                Cancel
              </button>
            )}
          {isResolver && market.status === "Closed" && (
            <>
              <button
                onClick={() => tryAction(() => resolveMarket(market.id, true))}
              >
                Resolve YES
              </button>
              <button
                className="secondary"
                onClick={() => tryAction(() => resolveMarket(market.id, false))}
              >
                Resolve NO
              </button>
            </>
          )}
        </div>
        {error && <div className="error">{error}</div>}
      </div>

      <div className="card">
        <div className="section-header compact-section">
          <div>
            <p className="eyebrow">Positions</p>
            <h2>Bets</h2>
          </div>
          <span className="muted">{bets.length} total</span>
        </div>
        {bets.length === 0 ? (
          <div className="muted">No bets placed yet.</div>
        ) : (
          bets.map((b) => (
            <div key={b.id} className="bet-row">
              <div>
                <strong>Bet #{b.id}</strong>
                <p className="caption">
                  {b.bettor.slice(0, 6)}...{b.bettor.slice(-4)}
                  {b.source === "chain" && <span className="status">Chain</span>}
                </p>
              </div>
              <div className="encrypted-summary">
                <span className="privacy-badge">🔒 Encrypted side</span>
                <span className="privacy-badge">🔒 Encrypted amount</span>
              </div>
              {b.txHash && (
                <div className="caption">
                  tx: <span className="code">{b.txHash.slice(0, 10)}...{b.txHash.slice(-6)}</span>
                </div>
              )}
              <span className="muted">{b.claimed ? "Claimed/refunded" : "Unclaimed"}</span>
            </div>
          ))
        )}
      </div>

      <Link to="/" className="back-link">
        Back to markets
      </Link>
    </div>
  );
}
