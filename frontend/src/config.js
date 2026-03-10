// ===== UPDATE THESE AFTER DEPLOYMENT =====
export const ROCKY_TOKEN_ADDRESS = "0x0E6dd50c52c8bf21BeC7D9Ccb518d13E2ABF4251";
export const SWAP_CONTRACT_ADDRESS = "0xA064c19D32Cea79cA96c0D8d831fa3D988Be7641";
// ==========================================

export const SEISMIC_CHAIN = {
  chainId: "0x1404",
  chainName: "Seismic Testnet",
  nativeCurrency: {
    name: "ETH",
    symbol: "ETH",
    decimals: 18,
  },
  rpcUrls: ["https://gcp-2.seismictest.net/rpc"],
  blockExplorerUrls: ["https://seismic-testnet.socialscan.io/"],
};

export const ROCKY_TOKEN_ABI = [
  "function balanceOf(address) view returns (uint256)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function allowance(address owner, address spender) view returns (uint256)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function faucet() external",
];

export const SWAP_ABI = [
  "function swapETHForROCKY() payable",
  "function swapROCKYForETH(uint256 rockyIn)",
  "function getAmountOut(uint256 amountIn, bool ethToRocky) view returns (uint256)",
  "function getPrice() view returns (uint256)",
  "function reserveETH() view returns (uint256)",
  "function reserveROCKY() view returns (uint256)",
  "event SwapETHForROCKY(address indexed user, uint256 ethIn, uint256 rockyOut)",
  "event SwapROCKYForETH(address indexed user, uint256 rockyIn, uint256 ethOut)",
  "event LiquidityAdded(address indexed provider, uint256 ethAmount, uint256 rockyAmount)",
];
