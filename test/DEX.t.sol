// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/DEXFactory.sol";
import "../src/MockERC20.sol";
import "../src/DEXPair.sol";

contract DEXTest is Test {
    DEXFactory factory;
    MockERC20 tokenA;
    MockERC20 tokenB;

    function setUp() public {
        factory = new DEXFactory();
        tokenA = new MockERC20("Token A", "TKNA");
        tokenB = new MockERC20("Token B", "TKNB");
    }

    // 1. Test: Pair Creation
    function testCreatePair() public {
        address pairAddress = factory.createPair(address(tokenA), address(tokenB));
        
        assertTrue(pairAddress != address(0), "Pair address should not be zero");
        
        address fetchedPair = factory.getPair(address(tokenA), address(tokenB));
        assertEq(pairAddress, fetchedPair, "Pair addresses should match");
    }

    // 2. Test: Adding Liquidity
    function testAddLiquidity() public {
        address pairAddr = factory.createPair(address(tokenA), address(tokenB));
        DEXPair pair = DEXPair(pairAddr);

        tokenA.mint(address(this), 100 ether);
        tokenB.mint(address(this), 100 ether);

        tokenA.approve(pairAddr, 100 ether);
        tokenB.approve(pairAddr, 100 ether);

        uint256 lpTokens = pair.addLiquidity(10 ether, 10 ether);
        
        assertEq(lpTokens, 10 ether, "LP tokens should be sqrt(10*10)");
        assertEq(pair.reserve0(), 10 ether);
        assertEq(pair.reserve1(), 10 ether);
    }

    // 3. Fuzz Test: Random Swaps
    function testFuzzSwap(uint256 amountA) public {
        vm.assume(amountA > 1000 && amountA < 50 ether);

        address pairAddr = factory.createPair(address(tokenA), address(tokenB));
        DEXPair pair = DEXPair(pairAddr);

        tokenA.mint(address(this), 100 ether);
        tokenB.mint(address(this), 100 ether);
        tokenA.approve(pairAddr, 100 ether);
        tokenB.approve(pairAddr, 100 ether);
        pair.addLiquidity(50 ether, 50 ether);

        uint256 expectedOut = pair.getAmountOut(amountA, 50 ether, 50 ether);
        
        tokenA.approve(pairAddr, amountA);
        pair.swap(amountA, 0, address(this));

        assertEq(pair.reserve0(), 50 ether + amountA);
        assertEq(pair.reserve1(), 50 ether - expectedOut);
    }

    // 4. Corrected Revert Test: Swap Zero Amount
    function test_Swap_RevertIf_AmountIsZero() public {
        address pairAddr = factory.createPair(address(tokenA), address(tokenB));
        DEXPair pair = DEXPair(pairAddr);
        
        tokenA.mint(address(this), 10 ether);
        tokenB.mint(address(this), 10 ether);
        tokenA.approve(pairAddr, 10 ether);
        tokenB.approve(pairAddr, 10 ether);
        pair.addLiquidity(5 ether, 5 ether);

        // Foundry modern way to expect revert
        vm.expectRevert("INSUFFICIENT_INPUT_AMOUNT");
        pair.swap(0, 0, address(this));
    }
}