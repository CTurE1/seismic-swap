export default function Header({ account, isCorrectChain, onConnect, onDisconnect, onSwitchChain }) {
  const shortAddr = account ? `${account.slice(0, 6)}...${account.slice(-4)}` : "";

  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-white/[0.06]">
      <div className="flex items-center gap-3">
        <div className="text-xl font-semibold tracking-tight text-white">
          Seismic<span className="text-[#CE9BAE]">Swap</span>
        </div>
        <span className="text-[10px] text-zinc-500 border border-zinc-800 rounded-full px-2 py-0.5 uppercase tracking-wider">
          Testnet
        </span>
      </div>
      <div className="flex items-center gap-3">
        {account && !isCorrectChain && (
          <button
            onClick={onSwitchChain}
            className="px-4 py-2 rounded-lg bg-amber-500/10 text-amber-400 text-sm font-medium hover:bg-amber-500/20 transition border border-amber-500/20"
          >
            Switch to Seismic
          </button>
        )}
        {account ? (
          <button
            onClick={onDisconnect}
            className="px-4 py-2 rounded-lg bg-white/[0.04] text-zinc-300 text-sm font-medium hover:bg-white/[0.08] transition border border-white/[0.06]"
          >
            {shortAddr}
          </button>
        ) : (
          <button
            onClick={onConnect}
            className="group relative px-5 py-2 rounded-lg bg-[#9C7282] text-white text-sm font-semibold overflow-hidden transition-all duration-300 hover:shadow-[0_0_20px_rgba(206,155,174,0.3)] hover:scale-[1.03] active:scale-[0.98]"
          >
            <span className="absolute inset-0 bg-gradient-to-r from-[#B08494] to-[#CE9BAE] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <span className="relative">Connect Wallet</span>
          </button>
        )}
      </div>
    </header>
  );
}
