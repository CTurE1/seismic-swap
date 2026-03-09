/**
 * Withdraw all liquidity from the OLD SeismicSwap contract.
 * Usage: npx hardhat run scripts/withdraw-liquidity.js --network seismic
 */
const hre = require("hardhat");

const OLD_SWAP_ADDRESS = "0x9DdD4b40C29a471f3d9301EC65698Bec35783333";

// Old contract ABI (uses GMIC naming)
const OLD_SWAP_ABI = [
  "function reserveETH() view returns (uint256)",
  "function reserveGMIC() view returns (uint256)",
  "function removeLiquidity() external",
];

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Account:", deployer.address);
  console.log("Balance:", hre.ethers.formatEther(await hre.ethers.provider.getBalance(deployer.address)), "ETH");

  const swap = new hre.ethers.Contract(OLD_SWAP_ADDRESS, OLD_SWAP_ABI, deployer);

  const rETH = await swap.reserveETH();
  const rGMIC = await swap.reserveGMIC();
  console.log("\nCurrent reserves in old contract:");
  console.log("  ETH:", hre.ethers.formatEther(rETH));
  console.log("  GMIC:", hre.ethers.formatEther(rGMIC));

  if (rETH === 0n && rGMIC === 0n) {
    console.log("\nNo liquidity to withdraw.");
    return;
  }

  console.log("\nWithdrawing all liquidity...");
  const tx = await swap.removeLiquidity();
  await tx.wait();

  console.log("Liquidity withdrawn!");
  console.log("Balance after:", hre.ethers.formatEther(await hre.ethers.provider.getBalance(deployer.address)), "ETH");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
