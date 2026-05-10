import { useEffect, useMemo, useState } from "react";
import type { Hash } from "viem";
import { useAccount, useSwitchChain, useWaitForTransactionReceipt, useWriteContract } from "wagmi";
import { CHAIN_ID, CONTRACT_ADDRESS, EXPLORER_BASE_URL, IS_CHAIN_DEMO_READY, predictionMarketAbi } from "../lib/contract";

interface ChainWriterProps {
  kind: "create" | "open" | "close" | "cancel" | "resolve" | "bet" | "claim" | "refund";
  label: string;
  disabled?: boolean;
  className?: string;
  args: readonly unknown[];
  onSubmitted?: (hash: Hash) => void;
  onConfirmed?: (hash: Hash) => void;
}

const FUNCTION_NAME = {
  create: "createMarket",
  open: "openMarket",
  close: "closeMarket",
  cancel: "cancelMarket",
  resolve: "resolveMarket",
  bet: "placeBet",
  claim: "claim",
  refund: "refund",
} as const;

export default function ChainWriter({
  kind,
  label,
  disabled,
  className,
  args,
  onSubmitted,
  onConfirmed,
}: ChainWriterProps) {
  const { isConnected, chainId } = useAccount();
  const { switchChain, isPending: isSwitching } = useSwitchChain();
  const { data: hash, error, isPending, writeContract } = useWriteContract();
  const receipt = useWaitForTransactionReceipt({ hash });
  const [confirmedHash, setConfirmedHash] = useState<Hash | null>(null);

  useEffect(() => {
    if (receipt.isSuccess && hash && confirmedHash !== hash) {
      setConfirmedHash(hash);
      onConfirmed?.(hash);
    }
  }, [confirmedHash, hash, onConfirmed, receipt.isSuccess]);

  const needsSwitch = isConnected && chainId !== CHAIN_ID;
  const txUrl = useMemo(() => (hash ? `${EXPLORER_BASE_URL}/tx/${hash}` : null), [hash]);

  if (!IS_CHAIN_DEMO_READY) {
    return <button className={className} disabled title="Missing VITE_CONTRACT_ADDRESS">{label}</button>;
  }

  return (
    <div className="chain-writer">
      {needsSwitch ? (
        <button className={className} disabled={isSwitching || disabled} onClick={() => switchChain({ chainId: CHAIN_ID })}>
          {isSwitching ? "Switching…" : `Switch to chain ${CHAIN_ID}`}
        </button>
      ) : (
        <button
          className={className}
          disabled={!isConnected || disabled || isPending || receipt.isLoading}
          onClick={() => {
            writeContract(
              {
                address: CONTRACT_ADDRESS,
                abi: predictionMarketAbi,
                functionName: FUNCTION_NAME[kind],
                args: args as never,
              },
              {
                onSuccess: (nextHash) => onSubmitted?.(nextHash),
              },
            );
          }}
        >
          {!isConnected ? "Connect wallet first" : isPending || receipt.isLoading ? "Submitting…" : label}
        </button>
      )}
      {txUrl && (
        <div className="muted tx-line">
          tx: <a href={txUrl} target="_blank" rel="noreferrer" className="code">{hash?.slice(0, 10)}…{hash?.slice(-6)}</a>
          {receipt.isSuccess ? " confirmed" : receipt.isError ? " failed" : " pending"}
        </div>
      )}
      {error && <div className="error">{error.message}</div>}
      {receipt.error && <div className="error">{receipt.error.message}</div>}
    </div>
  );
}
