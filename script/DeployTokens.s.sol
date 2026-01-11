// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/MockERC20.sol";

contract DeployTokens is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        vm.startBroadcast(deployerPrivateKey);

        // Deploying 4 different tokens for multiple pairs
        MockERC20 tokenA = new MockERC20("Token A", "TKNA");
        console.log("Token A deployed at:", address(tokenA));

        MockERC20 tokenB = new MockERC20("Token B", "TKNB");
        console.log("Token B deployed at:", address(tokenB));

        MockERC20 tokenC = new MockERC20("Token C", "TKNC");
        console.log("Token C deployed at:", address(tokenC));

        MockERC20 tokenD = new MockERC20("Token D", "TKND");
        console.log("Token D deployed at:", address(tokenD));

        vm.stopBroadcast();
    }
}