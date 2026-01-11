// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./DEXPair.sol";

contract DEXFactory {
    // Mapping to find pair by tokens
    mapping(address => mapping(address => address)) public getPair;
    address[] public allPairs;

    // Star Feature: Protocol Fee To (Future monetization ke liye)
    address public feeToSetter;
    address public feeTo;

    event PairCreated(address indexed token0, address indexed token1, address pair, uint);

    constructor() {
        feeToSetter = msg.sender;
    }

    function createPair(address tokenA, address tokenB) external returns (address pair) {
        require(tokenA != tokenB, "DEX: IDENTICAL_ADDRESSES");
        
        // Sorting tokens: Hamesha token0 chota address hoga
        (address token0, address token1) = tokenA < tokenB ? (tokenA, tokenB) : (tokenB, tokenA);
        require(token0 != address(0), "DEX: ZERO_ADDRESS");
        require(getPair[token0][token1] == address(0), "DEX: PAIR_EXISTS");

        // 🌟 CREATE2 Deployment (Professional & Deterministic)
        // Isse address calculate karna asaan ho jata hai bina blockchain query kiye
        bytes32 salt = keccak256(abi.encodePacked(token0, token1));
        DEXPair newPair = new DEXPair{salt: salt}(token0, token1);
        
        pair = address(newPair);

        // Dono taraf se mapping save taake search asaan ho
        getPair[token0][token1] = pair;
        getPair[token1][token0] = pair; 
        allPairs.push(pair);

        emit PairCreated(token0, token1, pair, allPairs.length);
    }

    function allPairsLength() external view returns (uint) {
        return allPairs.length;
    }

    // Star Feature: Governance
    function setFeeTo(address _feeTo) external {
        require(msg.sender == feeToSetter, "DEX: FORBIDDEN");
        feeTo = _feeTo;
    }
}