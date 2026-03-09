// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract RockyToken is ERC20, Ownable {
    uint256 public constant MAX_SUPPLY = 1_000_000_000 * 1e18; // 1 billion ROCKY

    constructor() ERC20("Rocky", "ROCKY") Ownable(msg.sender) {
        _mint(msg.sender, MAX_SUPPLY);
    }

    /// @notice Faucet: anyone can claim 10,000 ROCKY for testing
    function faucet() external {
        require(balanceOf(owner()) >= 10_000 * 1e18, "Faucet empty");
        _transfer(owner(), msg.sender, 10_000 * 1e18);
    }
}
