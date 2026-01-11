import { useReadContract } from 'wagmi';
import { formatEther, parseEther, isAddress } from 'viem';
import { useState, useEffect, useMemo } from 'react';
import { FACTORY_ADDRESS, FACTORY_ABI, PAIR_ABI } from '../constants/contracts';

export function useSwapLogic(tokenA, tokenB, inputAmount) {
  const [amountOut, setAmountOut] = useState("0.0");

  const isValidTokenA = tokenA && isAddress(tokenA);
  const isValidTokenB = tokenB && isAddress(tokenB);
  const tokensAreValid = isValidTokenA && isValidTokenB && tokenA.toLowerCase() !== tokenB.toLowerCase();

  const { isToken0, t0, t1 } = useMemo(() => {
    if (!tokensAreValid) return { isToken0: false, t0: undefined, t1: undefined };
    const is0 = tokenA.toLowerCase() < tokenB.toLowerCase();
    return { isToken0: is0, t0: is0 ? tokenA : tokenB, t1: is0 ? tokenB : tokenA };
  }, [tokenA, tokenB, tokensAreValid]);

  const { data: pairAddress } = useReadContract({
    address: FACTORY_ADDRESS,
    abi: FACTORY_ABI,
    functionName: 'getPair',
    args: t0 && t1 ? [t0, t1] : undefined,
    query: { enabled: !!t0 && !!t1 && tokensAreValid }
  });

  const { data: reserves } = useReadContract({
    address: pairAddress,
    abi: PAIR_ABI,
    functionName: 'getReserves',
    query: { 
      enabled: !!pairAddress && pairAddress !== '0x0000000000000000000000000000000000000000',
      refetchInterval: 2000 // Faster refresh
    }
  });

  useEffect(() => {
    // 1. Reset if inputs are missing
    if (!inputAmount || isNaN(Number(inputAmount)) || Number(inputAmount) <= 0) {
      setAmountOut("0.0");
      return;
    }

    // 2. Wait for reserves
    if (!reserves || !Array.isArray(reserves) || reserves.length < 2) {
      setAmountOut("0.0");
      return;
    }

    try {
      const reserve0 = BigInt(reserves[0]);
      const reserve1 = BigInt(reserves[1]);

      if (reserve0 === 0n || reserve1 === 0n) {
        setAmountOut("0.0");
        return;
      }

      const reserveIn = isToken0 ? reserve0 : reserve1;
      const reserveOut = isToken0 ? reserve1 : reserve0;

      // Uniswap V2 Math using BigInt
      const amountInWei = parseEther(inputAmount.toString());
      const amountInWithFee = amountInWei * 997n;
      const numerator = amountInWithFee * reserveOut;
      const denominator = (reserveIn * 1000n) + amountInWithFee;

      const resWei = numerator / denominator;
      const formatted = formatEther(resWei);
      
      // Safety: Format to 6 decimals
      const finalVal = parseFloat(formatted).toFixed(6);
      setAmountOut(finalVal);

      console.log("✅ Swap Calculated:", finalVal);

    } catch (err) {
      console.error("🔥 Math Error:", err);
      setAmountOut("0.0");
    }
  }, [inputAmount, reserves, isToken0, pairAddress]);

  return { 
    amountOut, 
    pairAddress,
    reserves // for debugging if needed
  };
}