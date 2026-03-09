import { useEffect, useRef, useState, useCallback } from "react";
import { Contract, formatEther, JsonRpcProvider } from "ethers";
import { SWAP_CONTRACT_ADDRESS, SWAP_ABI } from "../config";

const RPC_URL = "https://gcp-2.seismictest.net/rpc";

// Seismic may return block.timestamp in ms — normalize to seconds
const toSec = (t) => (t > 9_999_999_999 ? Math.floor(t / 1000) : t);

export default function PriceChart() {
  const chartContainerRef = useRef(null);
  const chartRef = useRef(null);
  const seriesRef = useRef(null);
  const [priceData, setPriceData] = useState([]);
  const [currentPrice, setCurrentPrice] = useState(null);
  const [priceChange, setPriceChange] = useState(0);
  const [chartReady, setChartReady] = useState(false);

  // Fetch historical swap events and build price data
  const fetchPriceHistory = useCallback(async () => {
    try {
      const provider = new JsonRpcProvider(RPC_URL);
      const swap = new Contract(SWAP_CONTRACT_ADDRESS, SWAP_ABI, provider);

      const currentBlock = await provider.getBlockNumber();
      const fromBlock = Math.max(0, currentBlock - 14400);

      const [ethToRockyEvents, rockyToEthEvents] = await Promise.all([
        swap.queryFilter("SwapETHForROCKY", fromBlock, currentBlock),
        swap.queryFilter("SwapROCKYForETH", fromBlock, currentBlock),
      ]);

      const allEvents = [...ethToRockyEvents, ...rockyToEthEvents].sort(
        (a, b) => a.blockNumber - b.blockNumber || a.transactionIndex - b.transactionIndex
      );

      const points = [];
      const seen = new Set();

      for (const event of allEvents) {
        const block = await event.getBlock();
        const timestamp = toSec(block.timestamp);

        let price;
        if (event.fragment.name === "SwapETHForROCKY") {
          const ethIn = Number(formatEther(event.args[1]));
          const rockyOut = Number(formatEther(event.args[2]));
          price = rockyOut / ethIn;
        } else {
          const rockyIn = Number(formatEther(event.args[1]));
          const ethOut = Number(formatEther(event.args[2]));
          price = rockyIn / ethOut;
        }

        let ts = timestamp;
        while (seen.has(ts)) ts++;
        seen.add(ts);
        points.push({ time: ts, value: price });
      }

      const rawPrice = await swap.getPrice();
      const currentPriceNum = Number(formatEther(rawPrice));
      setCurrentPrice(currentPriceNum);

      if (points.length > 0) {
        const firstPrice = points[0].value;
        setPriceChange(((currentPriceNum - firstPrice) / firstPrice) * 100);
      }

      const now = Math.floor(Date.now() / 1000);

      if (points.length === 0) {
        const baseTime = now - 3600;
        const syntheticPoints = [];
        for (let i = 0; i < 20; i++) {
          syntheticPoints.push({
            time: baseTime + i * 180,
            value: currentPriceNum * (1 + (Math.random() - 0.5) * 0.001),
          });
        }
        syntheticPoints.push({ time: now, value: currentPriceNum });
        setPriceData(syntheticPoints);
        return;
      }

      let ts = now;
      while (seen.has(ts)) ts++;
      points.push({ time: ts, value: currentPriceNum });
      points.sort((a, b) => a.time - b.time);
      setPriceData(points);
    } catch (e) {
      console.error("Failed to fetch price history:", e);
      try {
        const provider = new JsonRpcProvider(RPC_URL);
        const swap = new Contract(SWAP_CONTRACT_ADDRESS, SWAP_ABI, provider);
        const rawPrice = await swap.getPrice();
        const price = Number(formatEther(rawPrice));
        setCurrentPrice(price);

        const now = Math.floor(Date.now() / 1000);
        const pts = [];
        for (let i = 0; i < 10; i++) {
          pts.push({
            time: now - (10 - i) * 300,
            value: price * (1 + (Math.random() - 0.5) * 0.002),
          });
        }
        pts.push({ time: now, value: price });
        setPriceData(pts);
      } catch {
        // ignore
      }
    }
  }, []);

  // Initialize chart (dynamic import to handle v5 API)
  useEffect(() => {
    if (!chartContainerRef.current) return;
    let chart;
    let disposed = false;

    (async () => {
      try {
        const lc = await import("lightweight-charts");

        if (disposed) return;

        chart = lc.createChart(chartContainerRef.current, {
          layout: {
            background: { type: "solid", color: "transparent" },
            textColor: "#71717a",
            fontSize: 11,
          },
          grid: {
            vertLines: { color: "rgba(255,255,255,0.03)" },
            horzLines: { color: "rgba(255,255,255,0.03)" },
          },
          width: chartContainerRef.current.clientWidth,
          height: 220,
          rightPriceScale: {
            borderColor: "rgba(255,255,255,0.1)",
          },
          timeScale: {
            borderColor: "rgba(255,255,255,0.1)",
            timeVisible: true,
            secondsVisible: false,
          },
          crosshair: {
            horzLine: { color: "rgba(206, 155, 174, 0.3)" },
            vertLine: { color: "rgba(206, 155, 174, 0.3)" },
          },
        });

        // v5 API: addSeries with type, fallback to v4 addAreaSeries
        let series;
        if (typeof chart.addSeries === "function") {
          series = chart.addSeries(lc.AreaSeries, {
            lineColor: "#CE9BAE",
            topColor: "rgba(206, 155, 174, 0.2)",
            bottomColor: "rgba(206, 155, 174, 0.0)",
            lineWidth: 2,
            priceFormat: { type: "custom", formatter: (p) => p.toFixed(0) },
          });
        } else {
          series = chart.addAreaSeries({
            lineColor: "#CE9BAE",
            topColor: "rgba(206, 155, 174, 0.2)",
            bottomColor: "rgba(206, 155, 174, 0.0)",
            lineWidth: 2,
            priceFormat: { type: "custom", formatter: (p) => p.toFixed(0) },
          });
        }

        chartRef.current = chart;
        seriesRef.current = series;
        setChartReady(true);

        const handleResize = () => {
          if (chartContainerRef.current) {
            chart.applyOptions({ width: chartContainerRef.current.clientWidth });
          }
        };
        window.addEventListener("resize", handleResize);

        chartContainerRef.current._cleanup = () => {
          window.removeEventListener("resize", handleResize);
        };
      } catch (e) {
        console.error("Chart init failed:", e);
      }
    })();

    return () => {
      disposed = true;
      chartContainerRef.current?._cleanup?.();
      try {
        chart?.remove();
      } catch {}
    };
  }, []);

  // Update chart data
  useEffect(() => {
    if (seriesRef.current && priceData.length > 0 && chartReady) {
      try {
        seriesRef.current.setData(priceData);
        chartRef.current?.timeScale().fitContent();
      } catch (e) {
        console.error("Chart update failed:", e);
      }
    }
  }, [priceData, chartReady]);

  // Fetch on mount + poll
  useEffect(() => {
    fetchPriceHistory();
    const interval = setInterval(fetchPriceHistory, 10000);
    return () => clearInterval(interval);
  }, [fetchPriceHistory]);

  const fmt = (v) =>
    v ? Number(v).toLocaleString(undefined, { maximumFractionDigits: 0 }) : "—";

  return (
    <div className="bg-white/[0.02] rounded-2xl border border-white/[0.06] p-5 mb-4">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-xs font-medium text-zinc-500 uppercase tracking-wider">ROCKY / ETH Price</h3>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-xl font-semibold text-white">{fmt(currentPrice)}</span>
            <span className="text-xs text-zinc-600">ROCKY per ETH</span>
            {priceChange !== 0 && (
              <span
                className={`text-xs font-medium ${
                  priceChange >= 0 ? "text-[#CE9BAE]" : "text-red-400"
                }`}
              >
                {priceChange >= 0 ? "+" : ""}
                {priceChange.toFixed(2)}%
              </span>
            )}
          </div>
        </div>
      </div>
      <div ref={chartContainerRef} />
    </div>
  );
}
