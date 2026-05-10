import { Link } from "react-router-dom";
import { useStore } from "../store";

export default function MarketList() {
  const markets = useStore((s) => s.markets);
  const bets = useStore((s) => s.bets);

  const renderMarkets = () => {
    if (markets.length === 0) {
      return (
        <div className="empty">
          <div className="empty-icon" aria-hidden="true">
            ⌁
          </div>
          <h2>No markets yet</h2>
          <p>Create the first private market and start collecting encrypted predictions.</p>
          <Link to="/create" className="btn">
            Create Market
          </Link>
        </div>
      );
    }

    return (
      <div className="market-grid">
        {markets.map((m) => {
          const closesIn = Math.max(0, m.closeTime * 1000 - Date.now());
          const days = Math.ceil(closesIn / 86_400_000);
          const marketBets = bets.filter((bet) => bet.marketId === m.id).length;

          const countdownLabel = () => {
            if (m.status === "Resolved" || m.status === "Canceled") return "Final";
            if (closesIn === 0) return "Expired";
            if (days === 0) return "Closes today";
            if (days === 1) return "Closes tomorrow";
            return `Closes in ${days}d`;
          };

          return (
            <Link key={m.id} to={`/markets/${m.id}`} className="market-card">
              <div className="market-card-top">
                <span className={`status status-${m.status}`}>{m.status}</span>
                <span className={`countdown${closesIn === 0 && m.status !== "Resolved" && m.status !== "Canceled" ? " countdown-expired" : ""}`}>
                  {countdownLabel()}
                </span>
              </div>
              <h2>{m.question}</h2>
              <div className="market-meta">
                <span>{marketBets} encrypted bets</span>
                {m.source === "chain" && <span>Chain</span>}
                {m.status === "Resolved" && (
                  <span>Outcome {m.outcome ? "YES" : "NO"}</span>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    );
  };

  return (
    <div className="page-stack">
      <section className="hero">
        <div>
          <h1>Privacy-First Prediction Market</h1>
          <p>
            Trade on real outcomes with encrypted positions, private sizing, and
            transparent resolution.
          </p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-end' }}>
          <Link to="/create" className="btn hero-action">
            Create Market
          </Link>
          <span className="privacy-badge" style={{ fontSize: 11 }}>Demo mode — no wallet needed</span>
        </div>
      </section>
      <section className="section-header">
        <div>
          <p className="eyebrow">Markets</p>
          <h2>Open opportunities</h2>
        </div>
        <span className="muted">{markets.length} total</span>
      </section>
      {renderMarkets()}
    </div>
  );
}
