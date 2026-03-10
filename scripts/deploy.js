const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with account:", deployer.address);
  console.log("Balance:", hre.ethers.formatEther(await hre.ethers.provider.getBalance(deployer.address)), "ETH");

  // 1. Deploy ROCKY Token
  console.log("\n--- Deploying ROCKY Token ---");
  const RockyToken = await hre.ethers.getContractFactory("RockyToken");
  const rocky = await RockyToken.deploy();
  await rocky.waitForDeployment();
  const rockyAddress = await rocky.getAddress();
  console.log("ROCKY Token deployed to:", rockyAddress);

  // 2. Deploy SeismicSwap
  console.log("\n--- Deploying SeismicSwap ---");
  const SeismicSwap = await hre.ethers.getContractFactory("SeismicSwap");
  const swap = await SeismicSwap.deploy(rockyAddress);
  await swap.waitForDeployment();
  const swapAddress = await swap.getAddress();
  console.log("SeismicSwap deployed to:", swapAddress);

  // 3. Add initial liquidity: 0.1 ETH + 100,000 ROCKY (rate: 1 ETH = 1,000,000 ROCKY)
  console.log("\n--- Adding initial liquidity ---");
  const rockyLiquidity = hre.ethers.parseEther("100000"); // 100k ROCKY
  const ethLiquidity = hre.ethers.parseEther("0.1");      // 0.1 ETH

  // Approve ROCKY for swap contract
  const approveTx = await rocky.approve(swapAddress, rockyLiquidity);
  await approveTx.wait();
  console.log("Approved ROCKY for swap contract");

  // Add liquidity
  const liqTx = await swap.addLiquidity(rockyLiquidity, { value: ethLiquidity });
  await liqTx.wait();
  console.log("Added liquidity: 0.1 ETH + 100,000 ROCKY");

  // Summary
  console.log("\n========================================");
  console.log("DEPLOYMENT COMPLETE!");
  console.log("========================================");
  console.log("ROCKY Token:", rockyAddress);
  console.log("SeismicSwap:", swapAddress);
  console.log("Chain ID: 5124 (Seismic Testnet)");
  console.log("========================================");
  console.log("\nRun: node scripts/update-frontend.js", rockyAddress, swapAddress);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
