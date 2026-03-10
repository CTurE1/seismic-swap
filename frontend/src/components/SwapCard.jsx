import { useState, useEffect, useCallback } from "react";

const ArrowIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19" />
    <polyline points="19 12 12 19 5 12" />
  </svg>
);

export default function SwapCard({
  ethBalance,
  rockyBalance,
  loading,
  getQuote,
  onSwapETHForROCKY,
  onSwapROCKYForETH,
  onClaimFaucet,
  isConnected,
  isCorrectChain,
}) {
  const [ethToRocky, setEthToRocky] = useState(true);
  const [inputAmount, setInputAmount] = useState("");
  const [outputAmount, setOutputAmount] = useState("");
  const [quoteLoading, setQuoteLoading] = useState(false);

  const fromSymbol = ethToRocky ? "ETH" : "ROCKY";
  const toSymbol = ethToRocky ? "ROCKY" : "ETH";
  const fromBalance = ethToRocky ? ethBalance : rockyBalance;
  const toBalance = ethToRocky ? rockyBalance : ethBalance;

  const fetchQuote = useCallback(async () => {
    if (!inputAmount || Number(inputAmount) === 0) {
      setOutputAmount("");
      return;
    }
    setQuoteLoading(true);
    try {
      const out = await getQuote(inputAmount, ethToRocky);
      setOutputAmount(out);
    } catch {
      setOutputAmount("0");
    } finally {
      setQuoteLoading(false);
    }
  }, [inputAmount, ethToRocky, getQuote]);

  useEffect(() => {
    const timer = setTimeout(fetchQuote, 300);
    return () => clearTimeout(timer);
  }, [fetchQuote]);

  const handleSwapDirection = () => {
    setEthToRocky(!ethToRocky);
    setInputAmount("");
    setOutputAmount("");
  };

  const handleSwap = async () => {
    if (!inputAmount || Number(inputAmount) === 0) return;
    try {
      if (ethToRocky) {
        await onSwapETHForROCKY(inputAmount);
      } else {
        await onSwapROCKYForETH(inputAmount);
      }
      setInputAmount("");
      setOutputAmount("");
    } catch (e) {
      console.error("Swap failed:", e);
      const msg = e.reason || e.shortMessage || e.message || "Unknown error";
      alert("Swap failed: " + msg);
    }
  };

  const handleMax = () => {
    if (ethToRocky) {
      const max = Math.max(0, Number(ethBalance) - 0.01);
      setInputAmount(max > 0 ? max.toString() : "");
    } else {
      setInputAmount(rockyBalance);
    }
  };

  const fmt = (v) => Number(v).toLocaleString(undefined, { maximumFractionDigits: 6 });

  return (
    <div className="bg-white/[0.02] rounded-2xl border border-white/[0.06] p-5 backdrop-blur-xl">
      {/* From */}
      <div className="bg-white/[0.03] rounded-xl p-4 mb-2 overflow-hidden">
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs text-zinc-500 uppercase tracking-wider">From</span>
          <span className="text-xs text-zinc-500">
            Balance: {fmt(fromBalance)} {fromSymbol}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="number"
            placeholder="0.0"
            value={inputAmount}
            onChange={(e) => setInputAmount(e.target.value)}
            className="flex-1 min-w-0 bg-transparent text-2xl font-semibold text-white outline-none placeholder-zinc-700 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          />
          <button
            onClick={handleMax}
            className="text-xs text-[#CE9BAE] hover:text-[#E8C4D0] font-medium transition"
          >
            MAX
          </button>
          <div className="flex items-center gap-2 bg-white/[0.05] rounded-lg px-3 py-1.5 border border-white/[0.06] shrink-0">
            <div className={`w-4 h-4 rounded-full shrink-0 ${ethToRocky ? "bg-[#627EEA]" : "bg-[#CE9BAE]"}`} />
            <span className="text-sm font-semibold text-white whitespace-nowrap">{fromSymbol}</span>
          </div>
        </div>
      </div>

      {/* Switch direction */}
      <div className="flex justify-center -my-1 relative z-10">
        <button
          onClick={handleSwapDirection}
          className="bg-[#151517] border border-white/[0.08] rounded-lg p-2 hover:bg-[#1c1c1f] hover:border-white/[0.12] transition text-zinc-500 hover:text-[#CE9BAE]"
        >
          <ArrowIcon />
        </button>
      </div>

      {/* To */}
      <div className="bg-white/[0.03] rounded-xl p-4 mt-2 mb-4 overflow-hidden">
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs text-zinc-500 uppercase tracking-wider">To</span>
          <span className="text-xs text-zinc-500">
            Balance: {fmt(toBalance)} {toSymbol}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex-1 min-w-0 text-2xl font-semibold text-white truncate">
            {quoteLoading ? (
              <span className="text-zinc-600 animate-pulse">...</span>
            ) : outputAmount ? (
              fmt(outputAmount)
            ) : (
              <span className="text-zinc-700">0.0</span>
            )}
          </div>
          <div className="flex items-center gap-2 bg-white/[0.05] rounded-lg px-3 py-1.5 border border-white/[0.06] shrink-0">
            <div className={`w-4 h-4 rounded-full shrink-0 ${ethToRocky ? "bg-[#CE9BAE]" : "bg-[#627EEA]"}`} />
            <span className="text-sm font-semibold text-white whitespace-nowrap">{toSymbol}</span>
          </div>
        </div>
      </div>

      {/* Swap button */}
      {!isConnected ? (
        <div className="text-center text-zinc-500 text-sm py-3">
          Connect your wallet to swap
        </div>
      ) : !isCorrectChain ? (
        <div className="text-center text-amber-400 text-sm py-3">
          Switch to Seismic Testnet
        </div>
      ) : (
        <button
          onClick={handleSwap}
          disabled={loading || !inputAmount || Number(inputAmount) === 0}
          className="w-full py-3.5 rounded-xl font-semibold text-white bg-gradient-to-r from-[#7A5566] to-[#9C7282] hover:from-[#8B6677] hover:to-[#B08494] disabled:opacity-30 disabled:cursor-not-allowed transition text-base"
        >
          {loading ? "Swapping..." : "Swap"}
        </button>
      )}

      {/* Faucet */}
      {isConnected && isCorrectChain && (
        <button
          onClick={onClaimFaucet}
          disabled={loading}
          className="w-full mt-3 py-2.5 rounded-xl font-medium text-[#CE9BAE] bg-[#CE9BAE]/[0.06] hover:bg-[#CE9BAE]/[0.12] border border-[#CE9BAE]/[0.1] disabled:opacity-30 transition text-sm"
        >
          {loading ? "Claiming..." : "Claim 10,000 ROCKY from Faucet"}
        </button>
      )}
    </div>
  );
}
