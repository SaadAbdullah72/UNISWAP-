import React, { useState, useEffect, useCallback } from "react";
import { ethers } from "ethers";
import { ArrowDown, Wallet, RefreshCw, ArrowLeftRight, Droplets, Repeat, AlertCircle, Loader2 } from "lucide-react";
import "./App.css";

const CONFIG = {
  DEX_PAIR: '0x79aD343C2ce8C8848972D380E9DF6f8801A37Cf1',
  TKNA: '0xfBb419294B03d91c27d21a532b8dB50863710063',
  TKNB: '0xCb2b196e31F00ae94BE2AfAE96f8366F21DAC58E'
};

const PAIR_ABI = [
  // Reserves dekhne ke liye functions
  { "inputs": [], "name": "reserve0", "outputs": [{ "type": "uint256" }], "stateMutability": "view", "type": "function" },
  { "inputs": [], "name": "reserve1", "outputs": [{ "type": "uint256" }], "stateMutability": "view", "type": "function" },
  
  // Aapka naya Liquidity function (Jo 'mint' ki jagah use hoga)
  { 
    "inputs": [
      { "name": "amount0", "type": "uint256" }, 
      { "name": "amount1", "type": "uint256" }
    ], 
    "name": "addLiquidity", 
    "outputs": [{ "name": "liquidity", "type": "uint256" }], 
    "stateMutability": "nonpayable", "type": "function" 
  },

  // Aapka naya Remove Liquidity function
  { 
    "inputs": [{ "name": "lpAmount", "type": "uint256" }], 
    "name": "removeLiquidity", 
    "outputs": [
      { "name": "amount0", "type": "uint256" }, 
      { "name": "amount1", "type": "uint256" }
    ], 
    "stateMutability": "nonpayable", "type": "function" 
  },

  // Swap function (Aapke contract ke params ke mutabiq)
  { 
    "inputs": [
      { "name": "amount0Out", "type": "uint256" }, 
      { "name": "amount1Out", "type": "uint256" }, 
      { "name": "to", "type": "address" }, 
      { "name": "data", "type": "bytes" }
    ], 
    "name": "swap", "outputs": [], "stateMutability": "nonpayable", "type": "function" 
  }
];

const ERC20_ABI = [
  {"inputs": [{"name": "account", "type": "address"}], "name": "balanceOf", "outputs": [{"type": "uint256"}], "stateMutability": "view", "type": "function"},
  {"inputs": [{"name": "spender", "type": "address"}, {"name": "amount", "type": "uint256"}], "name": "approve", "outputs": [{"type": "bool"}], "stateMutability": "nonpayable", "type": "function"},
  {"inputs": [{"name": "to", "type": "address"}, {"name": "amount", "type": "uint256"}], "name": "transfer", "outputs": [{"type": "bool"}], "stateMutability": "nonpayable", "type": "function"}
];

function App() {
  const [activeTab, setActiveTab] = useState('swap'); 
  const [account, setAccount] = useState('');
  const [reserves, setReserves] = useState({ r0: "0", r1: "0" });
  const [balances, setBalances] = useState({ a: "0", b: "0" });
  const [isReversed, setIsReversed] = useState(false);
  const [amountIn, setAmountIn] = useState('');
  const [amountOut, setAmountOut] = useState('0.0');
  const [liqrA, setLiqrA] = useState('');
  const [liqrB, setLiqrB] = useState('');
  const [status, setStatus] = useState('');
  const [isPending, setIsPending] = useState(false);

  const updateData = useCallback(async () => {
    if (!window.ethereum || !account) return;
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const pair = new ethers.Contract(CONFIG.DEX_PAIR, PAIR_ABI, provider);
      const tA = new ethers.Contract(CONFIG.TKNA, ERC20_ABI, provider);
      const tB = new ethers.Contract(CONFIG.TKNB, ERC20_ABI, provider);
      const [r0, r1, bA, bB] = await Promise.all([
        pair.reserve0(), pair.reserve1(), tA.balanceOf(account), tB.balanceOf(account)
      ]);
      setReserves({ r0: ethers.formatEther(r0), r1: ethers.formatEther(r1) });
      setBalances({ a: ethers.formatEther(bA), b: ethers.formatEther(bB) });
    } catch (e) { console.error("Sync Error", e); }
  }, [account]);

  useEffect(() => {
    if (account) {
      updateData();
      const interval = setInterval(updateData, 5000);
      return () => clearInterval(interval);
    }
  }, [account, updateData]);

  // 🔥 Auto-Ratio for Liquidity
  const handleLiqrAChange = (val) => {
    setLiqrA(val);
    if (val && parseFloat(reserves.r1) > 0) {
      const ratio = (parseFloat(val) * parseFloat(reserves.r0)) / parseFloat(reserves.r1);
      setLiqrB(ratio.toFixed(6));
    } else {
      setLiqrB(val); // 1:1 if reserves are 0
    }
  };

  useEffect(() => {
    if (amountIn > 0 && reserves.r0 !== "0") {
      const x = isReversed ? parseFloat(reserves.r0) : parseFloat(reserves.r1);
      const y = isReversed ? parseFloat(reserves.r1) : parseFloat(reserves.r0);
      const dx = parseFloat(amountIn);
      const dy = (y * dx * 0.997) / (x + (dx * 0.997)); 
      setAmountOut(dy.toFixed(6));
    } else setAmountOut('0.0');
  }, [amountIn, reserves, isReversed]);

 const handleSupply = async () => {
  if (!liqrA || !liqrB) return alert("Enter amounts");
  setIsPending(true);
  try {
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    
    // 1. Sahi Token Order (Sorting) - Jaisa Factory mein hai
    const isASmaller = CONFIG.TKNA.toLowerCase() < CONFIG.TKNB.toLowerCase();
    const token0Addr = isASmaller ? CONFIG.TKNA : CONFIG.TKNB;
    const token1Addr = isASmaller ? CONFIG.TKNB : CONFIG.TKNA;
    
    // Amounts ko bhi usi order mein set karein
    const val0 = isASmaller ? ethers.parseEther(liqrA) : ethers.parseEther(liqrB);
    const val1 = isASmaller ? ethers.parseEther(liqrB) : ethers.parseEther(liqrA);

    const t0 = new ethers.Contract(token0Addr, ERC20_ABI, signer);
    const t1 = new ethers.Contract(token1Addr, ERC20_ABI, signer);
    const pair = new ethers.Contract(CONFIG.DEX_PAIR, PAIR_ABI, signer);

    // 2. Approvals (Sahi sequence mein)
    setStatus('Approving token0...');
    await (await t0.approve(CONFIG.DEX_PAIR, val0)).wait();
    setStatus('Approving token1...');
    await (await t1.approve(CONFIG.DEX_PAIR, val1)).wait();

    // 3. Add Liquidity (val0 hamesha token0 ke liye hona chahiye)
    setStatus('Adding Liquidity...');
    const tx = await pair.addLiquidity(val0, val1, { gasLimit: 500000 });
    await tx.wait();

    alert("✅ Success! Pool Balanced.");
    updateData();
  } catch (e) {
    console.error(e);
    alert("Reverted! Check token order or balances.");
  }
  setIsPending(false); setStatus('');
};
  // ... (Swap UI & Logic remains same as previous robust version)
  const handleSwap = async () => {
    if (!amountIn || amountOut === "0.0") return;
    setIsPending(true);
    try {
        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        const inputToken = isReversed ? CONFIG.TKNB : CONFIG.TKNA;
        const tContract = new ethers.Contract(inputToken, ERC20_ABI, signer);
        const pair = new ethers.Contract(CONFIG.DEX_PAIR, PAIR_ABI, signer);
        const amtInWei = ethers.parseEther(amountIn);
        const amtOutWei = ethers.parseEther((parseFloat(amountOut) * 0.98).toString());

        setStatus('Approving...');
        await (await tContract.approve(CONFIG.DEX_PAIR, amtInWei)).wait();
        setStatus('Swapping...');
        if (isReversed) { await (await pair.swap(amtOutWei, 0, account, "0x")).wait(); }
        else { await (await pair.swap(0, amtOutWei, account, "0x")).wait(); }
        alert("Swap Success! 🚀");
        setAmountIn('');
        updateData();
    } catch (e) { alert("Swap Failed"); }
    setIsPending(false); setStatus('');
  };

  return (
    <div className="main-container">
      <nav className="navbar">
        <div className="logo">🌌 Neon _<span>SWAP</span></div>
        <button onClick={() => !account && window.ethereum.request({method: 'eth_requestAccounts'}).then(accs => setAccount(accs[0]))} className="connect-btn">
          <Wallet size={16} /> {account ? `${account.slice(0,6)}...${account.slice(-4)}` : "Connect"}
        </button>
      </nav>

      <div className="tab-container">
        <button className={activeTab === 'swap' ? 'tab active' : 'tab'} onClick={() => setActiveTab('swap')}><Repeat size={16} /> Swap</button>
        <button className={activeTab === 'pool' ? 'tab active' : 'tab'} onClick={() => setActiveTab('pool')}><Droplets size={16} /> Pool</button>
      </div>

      <div className="swap-card animate-fade">
        {activeTab === 'swap' ? (
          <>
            <div className="input-group">
              <div className="input-label"><span>Pay</span><span>Bal: {isReversed ? parseFloat(balances.b).toFixed(2) : parseFloat(balances.a).toFixed(2)}</span></div>
              <div className="input-row">
                <input type="number" placeholder="0.0" value={amountIn} onChange={(e) => setAmountIn(e.target.value)} />
                <div className="token-badge">{isReversed ? 'TKNB' : 'TKNA'}</div>
              </div>
            </div>
            <div className="arrow-divider" onClick={() => setIsReversed(!isReversed)}><ArrowLeftRight size={18} /></div>
            <div className="input-group">
              <div className="input-label"><span>Receive</span><span>Bal: {isReversed ? parseFloat(balances.a).toFixed(2) : parseFloat(balances.b).toFixed(2)}</span></div>
              <div className="input-row">
                <input type="text" readOnly value={amountOut} />
                <div className="token-badge secondary">{isReversed ? 'TKNA' : 'TKNB'}</div>
              </div>
            </div>
            <button disabled={!account || isPending || !amountIn} onClick={handleSwap} className="main-action-btn">
              {isPending ? <RefreshCw className="animate-spin" /> : status || "Swap Now"}
            </button>
          </>
        ) : (
          <div className="pool-section">
            <h3 className="section-title">Add Liquidity</h3>
            <div className="input-group mb-4">
              <div className="input-label"><span>TKNA Amount</span><span>Bal: {parseFloat(balances.a).toFixed(2)}</span></div>
              <input type="number" value={liqrA} onChange={(e) => handleLiqrAChange(e.target.value)} placeholder="0.0"/>
            </div>
            <div className="input-group">
              <div className="input-label"><span>TKNB Amount (Ratio Sync)</span><span>Bal: {parseFloat(balances.b).toFixed(2)}</span></div>
              <input type="number" value={liqrB} readOnly placeholder="0.0"/>
            </div>
            <button disabled={!account || isPending} onClick={handleSupply} className="main-action-btn supply-btn">
               {isPending ? <div className="flex items-center justify-center gap-2"><Loader2 className="animate-spin" size={18}/> {status}</div> : "Supply Liquidity"}
            </button>
          </div>
        )}
      </div>

      <div className="footer-stats">
        Reserves: {parseFloat(reserves.r1).toFixed(2)} TKNA / {parseFloat(reserves.r0).toFixed(2)} TKNB
      </div>
    </div>
  );
}

export default App;