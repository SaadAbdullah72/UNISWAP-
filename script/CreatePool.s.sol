// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/DEXFactory.sol";
import "../src/MockERC20.sol";
import "../src/DEXPair.sol";

contract CreatePool is Script {
   function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        
        address factoryAddr = 0x096bf11eF765D577FE2a67b82a090956033C78d7;
        
        // --- Token List ---
        address tkA = 0xfBb419294B03d91c27d21a532b8dB50863710063;
        address tkB = 0xCb2b196e31F00ae94BE2AfAE96f8366F21DAC58E;
        address WETH = 0x7b79995e5f793A07Bc00c21412e50Ecae098E7f9;
        address LINK = 0x779873203435659Ad11f793b822f026768426d11;

        vm.startBroadcast(deployerPrivateKey);
        DEXFactory factory = DEXFactory(factoryAddr);

        // --- Creating Multiple Pairs (Naamo ko theek kar dia hai) ---
        
        createAndLog(factory, tkA, tkB, "TKNA/TKNB");
        createAndLog(factory, tkA, WETH, "TKNA/WETH");
        createAndLog(factory, tkB, WETH, "TKNB/WETH");
        createAndLog(factory, tkA, LINK, "TKNA/LINK");
        
        // Yahan ghalti thi (tkWETH -> WETH aur tkLINK -> LINK)
        createAndLog(factory, WETH, LINK, "WETH/LINK");

        vm.stopBroadcast();
    }
    // Helper function taake code saaf rahe
    function createAndLog(DEXFactory factory, address t0, address t1, string memory label) internal {
        address pair = factory.getPair(t0, t1);
        if(pair == address(0)) {
            pair = factory.createPair(t0, t1);
        }
        console.log(label, "Pool Address:", pair);
    }
}