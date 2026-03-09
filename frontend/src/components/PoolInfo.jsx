export default function PoolInfo({ reserveETH, reserveROCKY, price }) {
  const fmt = (v) => Number(v).toLocaleString(undefined, { maximumFractionDigits: 4 });

  return (
    <div className="bg-white/[0.02] rounded-2xl border border-white/[0.06] p-5 mb-4">
      <h3 className="text-xs font-medium text-zinc-500 mb-3 uppercase tracking-wider">Pool Info</h3>
      <div className="grid grid-cols-3 gap-4 text-center">
        <div>
          <div className="text-[11px] text-zinc-600 mb-1">ETH Reserve</div>
          <div className="text-lg font-semibold text-white">{fmt(reserveETH)}</div>
        </div>
        <div>
          <div className="text-[11px] text-zinc-600 mb-1">ROCKY Reserve</div>
          <div className="text-lg font-semibold text-white">{fmt(reserveROCKY)}</div>
        </div>
        <div>
          <div className="text-[11px] text-zinc-600 mb-1">Rate (1 ETH)</div>
          <div className="text-lg font-semibold text-[#CE9BAE]">{fmt(price)} ROCKY</div>
        </div>
      </div>
    </div>
  );
}
