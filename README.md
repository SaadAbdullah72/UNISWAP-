# 🦄 NeonSwap: Professional Full-Stack DEX (Uniswap-V2 Clone)

**NeonSwap** is a decentralized exchange protocol built on the Sepolia Testnet. It implements the core Uniswap-V2 architecture, featuring a Factory-Pair pattern, Automated Market Making (AMM), and a futuristic Neon-styled dashboard.

---

## 🌟 Key Technical Features

* **Factory-Pair Architecture**: Dynamically deploys unique liquidity pool contracts for any token pair using `CREATE2` for deterministic addressing.
* **Constant Product AMM**: Implements the $x \cdot y = k$ formula with a strictly enforced 0.3% trading fee.
* **Smart Liquidity Management**: Custom `addLiquidity` logic using `transferFrom` for seamless one-click deposits.
* **Security & Precision**: Includes `ReentrancyGuard` for protection and `Math.sqrt` for precise LP share calculations.
* **Real-time Synced UI**: A high-performance React frontend that syncs on-chain reserves and estimates prices instantly via `ethers.js`.

---

## 🔗 Deployed Addresses (Sepolia)

| Contract | Address |
| :--- | :--- |
| **DEX Factory** | `0x096bf11eF765D577FE2a67b82a090956033C78d7` |
| **Main Pair (TKNA-TKNB)** | `0x79aD343C2ce8C8848972D380E9DF6f8801A37Cf1` |
| **Mock Token A (TKNA)** | `0xfBb419294B03d91c27d21a532b8dB50863710063` |
| **Mock Token B (TKNB)** | `0xCb2b196e31F00ae94BE2AfAE96f8366F21DAC58E` |

---

## 🧪 How to Test

### 1. Get Test Tokens
To trade on NeonSwap, you need our test assets:
* Go to Sepolia Etherscan for [Token A](https://sepolia.etherscan.io/address/0xfBb419294B03d91c27d21a532b8dB50863710063#writeContract) and [Token B](https://sepolia.etherscan.io/address/0xCb2b196e31F00ae94BE2AfAE96f8366F21DAC58E#writeContract).
* Connect your wallet and use the `mint` function to receive test tokens.

### 2. Add Liquidity
* Open the **Pool** tab in the dashboard.
* Enter the amounts for both tokens.
* Approve both tokens when prompted by MetaMask.
* Click **Supply Liquidity** to initiate the `addLiquidity` call and receive your LP tokens.

### 3. Swap Tokens
* Use the **Swap** tab to trade between assets.
* The UI automatically calculates the output based on current pool reserves using the constant product formula.
* Click **Initiate Protocol** to execute the swap.

---

## 🛠️ Tech Stack
* **Smart Contracts**: Solidity (v0.8.20), Foundry.
* **Frontend**: React, Ethers.js, Lucide Icons.
* **Architecture**: Uniswap V2 Core (Factory & Pair).

---

Developed by [SaadAbdullah72](https://github.com/SaadAbdullah72)
