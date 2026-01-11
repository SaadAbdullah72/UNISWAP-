export const FACTORY_ADDRESS = "0x0a9e01cEa971E1d46348EDd6A68BE2f93Adaa362";

export const FACTORY_ABI = [
  { 
    "name": "getPair", 
    "type": "function", 
    "stateMutability": "view",
    "inputs": [
      { "internalType": "address", "name": "tokenA", "type": "address" }, 
      { "internalType": "address", "name": "tokenB", "type": "address" }
    ], 
    "outputs": [{ "internalType": "address", "name": "pair", "type": "address" }]
  }
];

export const PAIR_ABI = [
  {
    "type": "function",
    "name": "getReserves",
    "stateMutability": "view",
    "inputs": [],
    "outputs": [
      { "name": "_reserve0", "type": "uint112" },
      { "name": "_reserve1", "type": "uint112" },
      { "name": "_blockTimestampLast", "type": "uint32" }
    ]
  },
  {
    "type": "function",
    "name": "swap",
    "stateMutability": "nonpayable",
    "inputs": [
      { "name": "amount0Out", "type": "uint256" },
      { "name": "amount1Out", "type": "uint256" },
      { "name": "to", "type": "address" },
      { "name": "data", "type": "bytes" }
    ],
    "outputs": []
  }
];

export const TOKEN_ABI = [
  {
    "name": "balanceOf",
    "type": "function", 
    "stateMutability": "view",
    "inputs": [{ "internalType": "address", "name": "account", "type": "address" }],
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }]
  },
  {
    "name": "approve", 
    "type": "function", 
    "stateMutability": "nonpayable",
    "inputs": [
      { "internalType": "address", "name": "spender", "type": "address" }, 
      { "internalType": "uint256", "name": "amount", "type": "uint256" }
    ], 
    "outputs": [{ "internalType": "bool", "name": "", "type": "bool" }]
  }
];