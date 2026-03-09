/**
 * Add more liquidity to SeismicSwap.
 * Usage: npx hardhat run scripts/add-liquidity.js --network seismic
 *
 * Edit ETH_AMOUNT and ROCKY_AMOUNT below before running.
 */
const hre = require("hardhat");

// ===== EDIT THESE =====
const ETH_AMOUNT = "0.1";      // ETH to add
const ROCKY_AMOUNT = "100000"; // ROCKY to add
// ======================

// UPDATE THESE AFTER REDEPLOY
const ROCKY_ADDRESS = "0x391b61Ed89F897211e9fe43dF9f26c5518d3FAa9";
const SWAP_ADDRESS = "0x9DdD4b40C29a471f3d9301EC65698Bec35783333";

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Account:", deployer.address);
  console.log("Balance:", hre.ethers.formatEther(await hre.ethers.provider.getBalance(deployer.address)), "ETH");

  const rocky = await hre.ethers.getContractAt("RockyToken", ROCKY_ADDRESS);
  const swap = await hre.ethers.getContractAt("SeismicSwap", SWAP_ADDRESS);

  const rockyAmount = hre.ethers.parseEther(ROCKY_AMOUNT);
  const ethAmount = hre.ethers.parseEther(ETH_AMOUNT);

  // Show current reserves
  const rETH = await swap.reserveETH();
  const rROCKY = await swap.reserveROCKY();
  console.log("\nCurrent reserves:");
  console.log("  ETH:", hre.ethers.formatEther(rETH));
  console.log("  ROCKY:", hre.ethers.formatEther(rROCKY));

  // Approve + add liquidity
  console.log(`\nAdding ${ETH_AMOUNT} ETH + ${ROCKY_AMOUNT} ROCKY...`);
  const approveTx = await rocky.approve(SWAP_ADDRESS, rockyAmount);
  await approveTx.wait();

  const liqTx = await swap.addLiquidity(rockyAmount, { value: ethAmount });
  await liqTx.wait();

  // Show new reserves
  const newRETH = await swap.reserveETH();
  const newRROCKY = await swap.reserveROCKY();
  console.log("\nNew reserves:");
  console.log("  ETH:", hre.ethers.formatEther(newRETH));
  console.log("  ROCKY:", hre.ethers.formatEther(newRROCKY));
  console.log("\nDone!");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
