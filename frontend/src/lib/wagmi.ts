import { createConfig, http, injected } from "wagmi";
import { sepolia } from "wagmi/chains";
import { CHAIN_ID, RPC_URL } from "./contract";

const targetChain = CHAIN_ID === sepolia.id ? sepolia : sepolia;

export const wagmiConfig = createConfig({
  chains: [targetChain],
  transports: {
    [targetChain.id]: http(RPC_URL),
  },
  connectors: [injected()],
  multiInjectedProviderDiscovery: true,
  ssr: false,
});
