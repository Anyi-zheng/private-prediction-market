import { useEffect } from "react";
import { useAccount, useConnect, useDisconnect } from "wagmi";
import { getState, setAccount } from "../store";

function truncateAddress(address?: string) {
  return address ? `${address.slice(0, 6)}...${address.slice(-4)}` : "";
}

export default function WalletPanel() {
  const { address, isConnected } = useAccount();
  const { connectors, connect, error, isPending } = useConnect();
  const { disconnect } = useDisconnect();

  useEffect(() => {
    if (address && address !== getState().account) {
      setAccount(address);
    }
  }, [address]);

  return (
    <div className="wallet-panel">
      <div className="wallet-row">
        {isConnected ? (
          <>
            <span className="wallet-address">{truncateAddress(address)}</span>
            <button className="secondary compact" onClick={() => disconnect()}>
              Disconnect
            </button>
          </>
        ) : (
          <button
            className="secondary compact"
            disabled={isPending}
            onClick={() => connect({ connector: connectors[0] })}
          >
            {isPending ? "Connecting…" : "Connect wallet"}
          </button>
        )}
      </div>
      {error && <div className="error">{error.message}</div>}
    </div>
  );
}
