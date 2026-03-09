// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/// @title SeismicSwap - Simple ETH <-> ROCKY swap with constant product AMM
/// @notice A minimal DEX for swapping native ETH and ROCKY token on Seismic testnet
contract SeismicSwap is Ownable {
    using SafeERC20 for IERC20;

    IERC20 public immutable rockyToken;

    uint256 public reserveETH;
    uint256 public reserveROCKY;

    uint256 public constant FEE_NUMERATOR = 3;   // 0.3% fee
    uint256 public constant FEE_DENOMINATOR = 1000;

    event LiquidityAdded(address indexed provider, uint256 ethAmount, uint256 rockyAmount);
    event LiquidityRemoved(address indexed provider, uint256 ethAmount, uint256 rockyAmount);
    event SwapETHForROCKY(address indexed user, uint256 ethIn, uint256 rockyOut);
    event SwapROCKYForETH(address indexed user, uint256 rockyIn, uint256 ethOut);

    constructor(address _rockyToken) Ownable(msg.sender) {
        rockyToken = IERC20(_rockyToken);
    }

    /// @notice Add initial liquidity (owner only for simplicity)
    function addLiquidity(uint256 rockyAmount) external payable onlyOwner {
        require(msg.value > 0 && rockyAmount > 0, "Invalid amounts");

        rockyToken.safeTransferFrom(msg.sender, address(this), rockyAmount);

        reserveETH += msg.value;
        reserveROCKY += rockyAmount;

        emit LiquidityAdded(msg.sender, msg.value, rockyAmount);
    }

    /// @notice Remove all liquidity (owner only)
    function removeLiquidity() external onlyOwner {
        uint256 ethAmount = reserveETH;
        uint256 rockyAmount = reserveROCKY;

        reserveETH = 0;
        reserveROCKY = 0;

        rockyToken.safeTransfer(msg.sender, rockyAmount);
        payable(msg.sender).transfer(ethAmount);

        emit LiquidityRemoved(msg.sender, ethAmount, rockyAmount);
    }

    /// @notice Swap ETH for ROCKY tokens
    function swapETHForROCKY() external payable {
        require(msg.value > 0, "Send ETH");
        require(reserveETH > 0 && reserveROCKY > 0, "No liquidity");

        uint256 rockyOut = _getAmountOut(msg.value, reserveETH, reserveROCKY);
        require(rockyOut > 0, "Insufficient output");

        reserveETH += msg.value;
        reserveROCKY -= rockyOut;

        rockyToken.safeTransfer(msg.sender, rockyOut);

        emit SwapETHForROCKY(msg.sender, msg.value, rockyOut);
    }

    /// @notice Swap ROCKY tokens for ETH
    function swapROCKYForETH(uint256 rockyIn) external {
        require(rockyIn > 0, "Send ROCKY");
        require(reserveETH > 0 && reserveROCKY > 0, "No liquidity");

        uint256 ethOut = _getAmountOut(rockyIn, reserveROCKY, reserveETH);
        require(ethOut > 0, "Insufficient output");

        rockyToken.safeTransferFrom(msg.sender, address(this), rockyIn);

        reserveROCKY += rockyIn;
        reserveETH -= ethOut;

        payable(msg.sender).transfer(ethOut);

        emit SwapROCKYForETH(msg.sender, rockyIn, ethOut);
    }

    /// @notice Get output amount using constant product formula with fee
    function getAmountOut(uint256 amountIn, bool ethToRocky) external view returns (uint256) {
        if (ethToRocky) {
            return _getAmountOut(amountIn, reserveETH, reserveROCKY);
        } else {
            return _getAmountOut(amountIn, reserveROCKY, reserveETH);
        }
    }

    /// @notice Get price: how much ROCKY per 1 ETH
    function getPrice() external view returns (uint256) {
        if (reserveETH == 0) return 0;
        return (reserveROCKY * 1e18) / reserveETH;
    }

    /// @dev Constant product AMM formula: dy = (dx * fee * y) / (x + dx * fee)
    function _getAmountOut(
        uint256 amountIn,
        uint256 reserveIn,
        uint256 reserveOut
    ) internal pure returns (uint256) {
        uint256 amountInWithFee = amountIn * (FEE_DENOMINATOR - FEE_NUMERATOR);
        uint256 numerator = amountInWithFee * reserveOut;
        uint256 denominator = (reserveIn * FEE_DENOMINATOR) + amountInWithFee;
        return numerator / denominator;
    }

    receive() external payable {}
}
