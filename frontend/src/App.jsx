import Header from "./components/Header";
import SwapCard from "./components/SwapCard";
import PoolInfo from "./components/PoolInfo";
import PriceChart from "./components/PriceChart";
import ErrorBoundary from "./components/ErrorBoundary";
import { useWallet } from "./hooks/useWallet";
import { useSwap } from "./hooks/useSwap";

export default function App() {
  const wallet = useWallet();
  const swap = useSwap(wallet.provider, wallet.signer, wallet.account);

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-white">
      {/* Background glow — soft mauve/rose like Seismic */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[50%] -translate-x-1/2 w-[700px] h-[700px] bg-[#9C7282]/[0.04] rounded-full blur-[150px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-[#CE9BAE]/[0.03] rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10">
        <Header
          account={wallet.account}
          isCorrectChain={wallet.isCorrectChain}
          onConnect={wallet.connect}
          onDisconnect={wallet.disconnect}
          onSwitchChain={wallet.switchToSeismic}
        />

        <main className="max-w-lg mx-auto px-4 pt-12 pb-20">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2 tracking-tight">
              Swap on{" "}
              <span className="bg-gradient-to-r from-[#CE9BAE] to-[#E8C4D0] bg-clip-text text-transparent">
                Seismic
              </span>
            </h1>
            <p className="text-zinc-500 text-sm">
              Trade ETH and ROCKY on the Seismic Testnet
            </p>
          </div>

          <ErrorBoundary fallback="Chart failed to load">
            <PriceChart />
          </ErrorBoundary>

          <PoolInfo
            reserveETH={swap.reserveETH}
            reserveROCKY={swap.reserveROCKY}
            price={swap.price}
          />

          <SwapCard
            ethBalance={swap.ethBalance}
            rockyBalance={swap.rockyBalance}
            loading={swap.loading}
            getQuote={swap.getQuote}
            onSwapETHForROCKY={swap.swapETHForROCKY}
            onSwapROCKYForETH={swap.swapROCKYForETH}
            onClaimFaucet={swap.claimFaucet}
            isConnected={!!wallet.account}
            isCorrectChain={wallet.isCorrectChain}
          />

          {/* Contracts */}
          <div className="mt-6 bg-white/[0.02] rounded-2xl border border-white/[0.06] p-4">
            <h3 className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-3">Contracts</h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-zinc-500">ROCKY Token</span>
                <a
                  href="https://seismic-testnet.socialscan.io/address/0xAadB8deD83A8D8FF49f320F655Ce21DE73969a11"
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-[#CE9BAE] hover:text-[#E8C4D0] transition font-mono"
                >
                  0xAadB...9a11
                </a>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-zinc-500">SeismicSwap</span>
                <a
                  href="https://seismic-testnet.socialscan.io/address/0x62CA7563c47f73615e15531198868A68677ae9e5"
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-[#CE9BAE] hover:text-[#E8C4D0] transition font-mono"
                >
                  0x62CA...e9e5
                </a>
              </div>
            </div>
          </div>

          {/* Links */}
          <div className="mt-4 text-center space-x-4">
            <a
              href="https://seismic-testnet.socialscan.io/"
              target="_blank"
              rel="noreferrer"
              className="text-xs text-zinc-600 hover:text-[#CE9BAE] transition"
            >
              Explorer
            </a>
            <a
              href="https://community-faucet.seismictest.net/"
              target="_blank"
              rel="noreferrer"
              className="text-xs text-zinc-600 hover:text-[#CE9BAE] transition"
            >
              ETH Faucet
            </a>
            <a
              href="https://www.seismic.systems/"
              target="_blank"
              rel="noreferrer"
              className="text-xs text-zinc-600 hover:text-[#CE9BAE] transition"
            >
              Seismic
            </a>
          </div>
        </main>
      </div>
    </div>
  );
}
