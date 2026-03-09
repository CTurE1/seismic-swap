/**
 * Run this after deploying contracts to update frontend config with contract addresses.
 * Usage: node scripts/update-frontend.js <ROCKY_ADDRESS> <SWAP_ADDRESS>
 */
const fs = require("fs");
const path = require("path");

const [, , rockyAddr, swapAddr] = process.argv;

if (!rockyAddr || !swapAddr) {
  console.log("Usage: node scripts/update-frontend.js <ROCKY_ADDRESS> <SWAP_ADDRESS>");
  process.exit(1);
}

const configPath = path.join(__dirname, "..", "frontend", "src", "config.js");
let config = fs.readFileSync(configPath, "utf8");

config = config.replace(
  /export const ROCKY_TOKEN_ADDRESS = ".*"/,
  `export const ROCKY_TOKEN_ADDRESS = "${rockyAddr}"`
);
config = config.replace(
  /export const SWAP_CONTRACT_ADDRESS = ".*"/,
  `export const SWAP_CONTRACT_ADDRESS = "${swapAddr}"`
);

fs.writeFileSync(configPath, config);
console.log("Updated frontend/src/config.js:");
console.log("  ROCKY_TOKEN_ADDRESS =", rockyAddr);
console.log("  SWAP_CONTRACT_ADDRESS =", swapAddr);
