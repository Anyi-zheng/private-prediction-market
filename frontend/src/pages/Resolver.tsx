import { useState } from "react";
import { Link } from "react-router-dom";
import { cancelMarket, closeMarket, resolveMarket, useStore } from "../store";

export default function Resolver() {
  const account = useStore((s) => s.account);
  const markets = useStore((s) => s.markets.filter((m) => m.resolver === s.account));
  const [error, setError] = useState<string | null>(null);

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
      <div className="page-title">
        <p className="eyebrow">Special role</p>
        <h1>Resolver Panel</h1>
        <p className="caption">{account.slice(0, 6)}...{account.slice(-4)}</p>
        {error && <div className="error">{error}</div>}
      </div>
      {markets.length === 0 ? (
        <div className="empty">
          <div className="empty-icon" aria-hidden="true">
            ⌁
          </div>
          <h2>No markets assigned</h2>
          <p>Markets assigned to this resolver address will appear here.</p>
          <p className="caption" style={{ marginTop: 8 }}>
            Tip: Press <kbd style={{ background: '#191c23', border: '1px solid #2d3340', borderRadius: 4, padding: '2px 6px', fontSize: 11 }}>Ctrl+Shift+D</kbd> to open dev tools and switch to the Resolver account.
          </p>
        </div>
      ) : (
        markets.map((market) => (
          <div className="card" key={market.id}>
            <div className="bet-card-header">
              <div>
                <p className="eyebrow">Market #{market.id}</p>
                <h2>{market.question}</h2>
              </div>
              <div className="row">
                <span className={`status status-${market.status}`}>{market.status}</span>
                {market.source === "chain" && <span className="status">Chain</span>}
              </div>
            </div>
            <details className="rules-panel">
              <summary>Resolution rules</summary>
              <p>{market.resolutionRules}</p>
            </details>
            <div className="row">
              {market.status === "Open" && (
                <button className="secondary" onClick={() => tryAction(() => closeMarket(market.id))}>
                  Close
                </button>
              )}
              {market.status === "Closed" && (
                <>
                  <button onClick={() => tryAction(() => resolveMarket(market.id, true))}>
                    Resolve YES
                  </button>
                  <button className="secondary" onClick={() => tryAction(() => resolveMarket(market.id, false))}>
                    Resolve NO
                  </button>
                </>
              )}
              {["Created", "Open", "Closed"].includes(market.status) && (
                <button className="danger" onClick={() => tryAction(() => cancelMarket(market.id))}>
                  Cancel
                </button>
              )}
              <Link to={`/markets/${market.id}`} className="back-link">
                Detail
              </Link>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
