import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAccount } from "wagmi";
import { DEMO_RESOLVER, createMarket } from "../store";

export default function CreateMarket() {
  const navigate = useNavigate();
  const { address } = useAccount();
  const [question, setQuestion] = useState("");
  const [rules, setRules] = useState("");
  const [resolver, setResolver] = useState<string>(address ?? DEMO_RESOLVER);
  const [days, setDays] = useState(7);
  const [error, setError] = useState<string | null>(null);

  const closeTime = useMemo(() => Math.floor(Date.now() / 1000) + days * 86400, [days]);

  useEffect(() => {
    if (address) {
      setResolver(address);
    }
  }, [address]);

  const addMarket = () => {
    const market = createMarket({
      question,
      resolutionRules: rules,
      closeTime,
      resolver,
    });
    navigate(`/markets/${market.id}`);
  };

  return (
    <div className="form-shell">
      <div className="page-title">
        <p className="eyebrow">New market</p>
        <h1>Create Market</h1>
      </div>
      <div className="form-grid">
        <label>
          Question
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Will ETH close above $5,000 by the end of 2026?"
          />
        </label>
        <label>
          Resolution rules
          <textarea
            value={rules}
            onChange={(e) => setRules(e.target.value)}
            rows={5}
            placeholder="Describe the source of truth, deadline, and exact YES/NO criteria."
          />
        </label>
        <label>
          Resolver
          <input
            value={resolver}
            onChange={(e) => setResolver(e.target.value)}
            placeholder="Connected wallet address"
            spellCheck={false}
          />
        </label>
        <label>
          Close in days
          <input
            type="number"
            min={1}
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
          />
        </label>
      </div>
      {error && <div className="error">{error}</div>}
      <div className="row">
        <button
          onClick={() => {
            setError(null);
            try {
              addMarket();
            } catch (e) {
              setError(e instanceof Error ? e.message : String(e));
            }
          }}
        >
          Create Market
        </button>
      </div>
    </div>
  );
}
