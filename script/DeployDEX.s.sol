// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/DEXFactory.sol";

contract DeployDEX is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        
        // Sepolia tokens ke addresses yahan dalein
        address tokenA = 0xfBb419294B03d91c27d21a532b8dB50863710063; 
        address tokenB = 0xCb2b196e31F00ae94BE2AfAE96f8366F21DAC58E;

        vm.startBroadcast(deployerPrivateKey);

        // 1. Factory Deploy karna
        DEXFactory factory = new DEXFactory();
        console.log("Factory Deployed at:", address(factory));

        // 2. Initial Pair Create karna
        address pair = factory.createPair(tokenA, tokenB);
        console.log("Initial Pair Created at:", pair);

        vm.stopBroadcast();
    }
}