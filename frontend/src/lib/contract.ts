import type { Abi } from "viem";

export const CONTRACT_ADDRESS =
  (import.meta.env.VITE_CONTRACT_ADDRESS as `0x${string}` | undefined) ??
  "0x0000000000000000000000000000000000000000";

export const CHAIN_ID = Number(import.meta.env.VITE_CHAIN_ID ?? "11155111");
export const RPC_URL =
  import.meta.env.VITE_RPC_URL ?? "https://ethereum-sepolia-rpc.publicnode.com";
export const EXPLORER_BASE_URL =
  import.meta.env.VITE_EXPLORER_BASE_URL ?? "https://sepolia.etherscan.io";
export const IS_CHAIN_DEMO_READY = /^0x[a-fA-F0-9]{40}$/.test(CONTRACT_ADDRESS)
  && CONTRACT_ADDRESS !== "0x0000000000000000000000000000000000000000";

export const predictionMarketAbi = [
  {
    inputs: [
      { internalType: "string", name: "question", type: "string" },
      { internalType: "string", name: "resolutionRules", type: "string" },
      { internalType: "uint256", name: "closeTime", type: "uint256" },
      { internalType: "address", name: "resolver", type: "address" },
    ],
    name: "createMarket",
    outputs: [{ internalType: "uint256", name: "marketId", type: "uint256" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "marketId", type: "uint256" }],
    name: "openMarket",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "marketId", type: "uint256" }],
    name: "closeMarket",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { internalType: "uint256", name: "marketId", type: "uint256" },
      { internalType: "bytes", name: "encryptedSide", type: "bytes" },
      { internalType: "bytes", name: "encryptedAmount", type: "bytes" },
    ],
    name: "placeBet",
    outputs: [{ internalType: "uint256", name: "betId", type: "uint256" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "marketId", type: "uint256" }],
    name: "cancelMarket",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { internalType: "uint256", name: "marketId", type: "uint256" },
      { internalType: "bool", name: "outcome", type: "bool" },
    ],
    name: "resolveMarket",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "betId", type: "uint256" }],
    name: "claim",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "betId", type: "uint256" }],
    name: "refund",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
] as const satisfies Abi;
