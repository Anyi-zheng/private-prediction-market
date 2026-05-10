import { NavLink, Route, Routes } from "react-router-dom";
import { useEffect, useState } from "react";
import WalletPanel from "./components/WalletPanel";
import DevPanel from "./components/DevPanel";
import MarketList from "./pages/MarketList";
import MarketDetail from "./pages/MarketDetail";
import CreateMarket from "./pages/CreateMarket";
import PlaceBet from "./pages/PlaceBet";
import MyBets from "./pages/MyBets";
import Resolver from "./pages/Resolver";

export default function App() {
  const [devPanelOpen, setDevPanelOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === "d") {
        event.preventDefault();
        setDevPanelOpen((open) => !open);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand-area">
          <div className="brand-row">
            <h1>Prediction Market</h1>
            <span className="privacy-badge" aria-label="FHE encrypted">
              <span aria-hidden="true">🔒</span> FHE Encrypted
            </span>
          </div>
          <nav className="main-nav">
            <NavLink to="/" end>
              Markets
            </NavLink>
            <NavLink to="/create">Create</NavLink>
            <NavLink to="/bets">My Bets</NavLink>
          </nav>
        </div>
        <div className="header-actions">
          <NavLink to="/resolver" className="resolver-link">
            Resolver Panel
          </NavLink>
          <WalletPanel />
        </div>
      </header>

      <Routes>
        <Route path="/" element={<MarketList />} />
        <Route path="/create" element={<CreateMarket />} />
        <Route path="/markets/:id" element={<MarketDetail />} />
        <Route path="/markets/:id/bet" element={<PlaceBet />} />
        <Route path="/bets" element={<MyBets />} />
        <Route path="/resolver" element={<Resolver />} />
        <Route
          path="*"
          element={<div className="empty">Page not found.</div>}
        />
      </Routes>
      <DevPanel open={devPanelOpen} onClose={() => setDevPanelOpen(false)} />
    </div>
  );
}
