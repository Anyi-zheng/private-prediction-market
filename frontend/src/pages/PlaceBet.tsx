import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { placeBet, useStore } from "../store";

export default function PlaceBet() {
  const { id } = useParams();
  const marketId = Number(id);
  const navigate = useNavigate();
  const market = useStore((s) => s.markets.find((m) => m.id === marketId));
  const [side, setSide] = useState<"YES" | "NO">("YES");
  const [amount, setAmount] = useState("1");
  const [error, setError] = useState<string | null>(null);

  if (!market) return <div className="empty">Market #{id} not found.</div>;

  const addBet = () => {
    placeBet({ marketId, side, amount });
    navigate(`/markets/${marketId}`);
  };

  return (
    <div className="form-shell bet-shell">
      <div className="page-title">
        <p className="eyebrow">Encrypted position</p>
        <h1>Place Bet</h1>
      </div>
      <div className="question-panel">{market.question}</div>
      <div className="form-grid">
        <div>
          <div className="field-label">Side</div>
          <div className="side-toggle" role="group" aria-label="Bet side">
            <button
              type="button"
              className={side === "YES" ? "selected yes" : "secondary"}
              onClick={() => setSide("YES")}
            >
              YES
            </button>
            <button
              type="button"
              className={side === "NO" ? "selected no" : "secondary"}
              onClick={() => setSide("NO")}
            >
              NO
            </button>
          </div>
        </div>
        <label>
          Amount
          <input
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            inputMode="decimal"
            placeholder="1.00"
          />
        </label>
      </div>
      {error && <div className="error">{error}</div>}
      <div className="submit-bar">
        <span className="privacy-badge">🔒 Encrypted before submission</span>
        <button
          onClick={() => {
            setError(null);
            try {
              addBet();
            } catch (e) {
              setError(e instanceof Error ? e.message : String(e));
            }
          }}
        >
          Place Bet
        </button>
        <Link to={`/markets/${marketId}`} className="muted">
          Cancel
        </Link>
      </div>
    </div>
  );
}
