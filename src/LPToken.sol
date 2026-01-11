// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {ERC20} from "lib/solmate/src/tokens/ERC20.sol";

contract LPToken is ERC20 {
    address public pair;

    constructor() ERC20("D-Payroll LP Token", "D-LP", 18) {
        pair = msg.sender;
    }

    function mint(address to, uint256 amount) external {
        require(msg.sender == pair, "Only Pair can mint");
        _mint(to, amount);
    }

    function burn(address from, uint256 amount) external {
        require(msg.sender == pair, "Only Pair can burn");
        _burn(from, amount);
    }
}