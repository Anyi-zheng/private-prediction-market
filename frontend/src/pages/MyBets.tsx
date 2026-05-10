import { useState } from "react";
import { Link } from "react-router-dom";
import { claimBet, refundBet, useStore } from "../store";

export default function MyBets() {
  const account = useStore((s) => s.account);
  const bets = useStore((s) => s.bets.filter((b) => b.bettor === s.account));
  const markets = useStore((s) => s.markets);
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
        <p className="eyebrow">Portfolio</p>
        <h1>My Bets</h1>
        <p className="caption">{account.slice(0, 6)}...{account.slice(-4)}</p>
        {error && <div className="error">{error}</div>}
      </div>
      {bets.length === 0 ? (
        <div className="empty">
          <div className="empty-icon" aria-hidden="true">
            ⌁
          </div>
          <h2>No bets yet</h2>
          <p>Your encrypted positions will appear here after you place a bet.</p>
          <Link to="/" className="btn">
            Browse Markets
          </Link>
        </div>
      ) : (
        bets.map((bet) => {
          const market = markets[bet.marketId];
          return (
            <div className="card" key={bet.id}>
              <div className="bet-card-header">
                <div>
                  <p className="eyebrow">Bet #{bet.id}</p>
                  <h2>{market?.question ?? `Market #${bet.marketId}`}</h2>
                </div>
                {bet.source === "chain" && <span className="status">Chain</span>}
              </div>
              <div className="encrypted-summary">
                <span className="privacy-badge">🔒 Side encrypted</span>
                <span className="privacy-badge">🔒 Amount encrypted</span>
                <span className="status">{bet.claimed ? "Claimed/refunded" : "Pending"}</span>
              </div>
              {bet.txHash && (
                <div className="caption">
                  tx: <span className="code">{bet.txHash.slice(0, 10)}...{bet.txHash.slice(-6)}</span>
                </div>
              )}
              <div className="row action-row">
                <button disabled={bet.claimed} onClick={() => tryAction(() => claimBet(bet.id))}>
                  Claim
                </button>
                <button
                  className="secondary"
                  disabled={bet.claimed}
                  onClick={() => tryAction(() => refundBet(bet.id))}
                >
                  Refund
                </button>
                <Link to={`/markets/${bet.marketId}`} className="back-link">
                  Market detail
                </Link>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
