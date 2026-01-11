// SimpleTest.jsx
import { useState } from 'react';
import { useSwapLogic } from './hooks/useSwap';

function SimpleTest() {
  // Test token addresses - Sepolia test tokens
  const [tokenA] = useState('0x7b79995e5f793A07Bc00c21412e50Ecae098E7f9'); // WETH Sepolia
  const [tokenB] = useState('0xFF34B3d4Aee8ddCd6F9AFFFB6Fe49bD371b8a357'); // DAI Sepolia
  const [inputAmount, setInputAmount] = useState('1');

  const { amountOut, pairAddress, isLoading } = useSwapLogic(tokenA, tokenB, inputAmount);

  return (
    <div style={{ padding: '20px' }}>
      <h1>Simple Swap Test</h1>
      
      <div style={{ margin: '20px 0' }}>
        <label>Input Amount (ETH): </label>
        <input 
          type="text" 
          value={inputAmount}
          onChange={(e) => setInputAmount(e.target.value)}
          style={{ padding: '10px', fontSize: '16px' }}
        />
      </div>

      <div style={{ margin: '20px 0', padding: '20px', background: '#f0f0f0' }}>
        <h2>Results:</h2>
        <p><strong>Token A (WETH):</strong> {tokenA}</p>
        <p><strong>Token B (DAI):</strong> {tokenB}</p>
        <p><strong>Pair Address:</strong> {pairAddress || 'Not found'}</p>
        <p><strong>Loading:</strong> {isLoading ? 'Yes' : 'No'}</p>
        <p><strong>Input Amount:</strong> {inputAmount}</p>
        <p><strong>Amount Out:</strong> <span style={{ fontSize: '24px', fontWeight: 'bold' }}>{amountOut}</span></p>
      </div>

      <div style={{ margin: '20px 0', padding: '20px', background: '#e0f7fa' }}>
        <h3>Test with these Sepolia tokens:</h3>
        <ul>
          <li>WETH: 0x7b79995e5f793A07Bc00c21412e50Ecae098E7f9</li>
          <li>DAI: 0xFF34B3d4Aee8ddCd6F9AFFFB6Fe49bD371b8a357</li>
          <li>LINK: 0x779877A7B0D9E8603169DdbD7836e478b4624789</li>
          <li>USDC: 0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238</li>
        </ul>
      </div>
    </div>
  );
}

export default SimpleTest;