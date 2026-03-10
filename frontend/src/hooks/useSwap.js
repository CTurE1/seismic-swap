import { useState, useEffect, useCallback, useRef } from "react";
import { Contract, parseEther, formatEther, JsonRpcProvider } from "ethers";
import {
  ROCKY_TOKEN_ADDRESS,
  SWAP_CONTRACT_ADDRESS,
  ROCKY_TOKEN_ABI,
  SWAP_ABI,
  SEISMIC_CHAIN,
} from "../config";

// Public provider for reading pool data without wallet
const publicProvider = new JsonRpcProvider(SEISMIC_CHAIN.rpcUrls[0]);

export function useSwap(provider, signer, account) {
  const [reserveETH, setReserveETH] = useState("0");
  const [reserveROCKY, setReserveROCKY] = useState("0");
  const [ethBalance, setEthBalance] = useState("0");
  const [rockyBalance, setRockyBalance] = useState("0");
  const [price, setPrice] = useState("0");
  const [loading, setLoading] = useState(false);

  // Fetch pool data (reserves, price) — always works via public RPC
  const fetchPoolData = useCallback(async () => {
    try {
      const swap = new Contract(SWAP_CONTRACT_ADDRESS, SWAP_ABI, publicProvider);
      const [rETH, rROCKY, priceRaw] = await Promise.all([
        swap.reserveETH(),
        swap.reserveROCKY(),
        swap.getPrice(),
      ]);
      setReserveETH(formatEther(rETH));
      setReserveROCKY(formatEther(rROCKY));
      setPrice(formatEther(priceRaw));
    } catch (e) {
      console.error("Error fetching pool data:", e);
    }
  }, []);

  // Fetch user balances — requires wallet connection
  const fetchUserData = useCallback(async () => {
    if (!provider || !account) return;
    try {
      const rocky = new Contract(ROCKY_TOKEN_ADDRESS, ROCKY_TOKEN_ABI, provider);
      const [ethBal, rockyBal] = await Promise.all([
        provider.getBalance(account),
        rocky.balanceOf(account),
      ]);
      setEthBalance(formatEther(ethBal));
      setRockyBalance(formatEther(rockyBal));
    } catch (e) {
      console.error("Error fetching user data:", e);
    }
  }, [provider, account]);

  const fetchData = useCallback(async () => {
    await Promise.all([fetchPoolData(), fetchUserData()]);
  }, [fetchPoolData, fetchUserData]);

  // Reset user balances when wallet disconnects
  useEffect(() => {
    if (!account) {
      setEthBalance("0");
      setRockyBalance("0");
    }
  }, [account]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const getQuote = useCallback(
    async (amount, ethToRocky) => {
      if (!amount || Number(amount) === 0) return "0";
      try {
        const swap = new Contract(SWAP_CONTRACT_ADDRESS, SWAP_ABI, publicProvider);
        const out = await swap.getAmountOut(parseEther(amount), ethToRocky);
        return formatEther(out);
      } catch {
        return "0";
      }
    },
    []
  );

  const swapETHForROCKY = useCallback(
    async (ethAmount) => {
      if (!signer) return;
      setLoading(true);
      try {
        const swap = new Contract(SWAP_CONTRACT_ADDRESS, SWAP_ABI, signer);
        const tx = await swap.swapETHForROCKY({ value: parseEther(ethAmount), gasLimit: 300_000n });
        await tx.wait();
        await fetchData();
      } finally {
        setLoading(false);
      }
    },
    [signer, fetchData]
  );

  const swapROCKYForETH = useCallback(
    async (rockyAmount) => {
      if (!signer) return;
      setLoading(true);
      try {
        const rocky = new Contract(ROCKY_TOKEN_ADDRESS, ROCKY_TOKEN_ABI, signer);
        const swap = new Contract(SWAP_CONTRACT_ADDRESS, SWAP_ABI, signer);
        const amount = parseEther(rockyAmount);

        // Check allowance
        const allowance = await rocky.allowance(
          account,
          SWAP_CONTRACT_ADDRESS
        );
        if (allowance < amount) {
          const approveTx = await rocky.approve(SWAP_CONTRACT_ADDRESS, amount, { gasLimit: 100_000n });
          await approveTx.wait();
        }

        const tx = await swap.swapROCKYForETH(amount, { gasLimit: 300_000n });
        await tx.wait();
        await fetchData();
      } finally {
        setLoading(false);
      }
    },
    [signer, account, fetchData]
  );

  const claimFaucet = useCallback(async () => {
    if (!signer) return;
    setLoading(true);
    try {
      const rocky = new Contract(ROCKY_TOKEN_ADDRESS, ROCKY_TOKEN_ABI, signer);
      const tx = await rocky.faucet({ gasLimit: 100_000n });
      await tx.wait();
      await fetchData();
    } finally {
      setLoading(false);
    }
  }, [signer, fetchData]);

  return {
    reserveETH,
    reserveROCKY,
    ethBalance,
    rockyBalance,
    price,
    loading,
    getQuote,
    swapETHForROCKY,
    swapROCKYForETH,
    claimFaucet,
    refresh: fetchData,
  };
}
