// Deployment configuration for different networks
export const deploymentConfigs = {
  // Local development
  hardhat: {
    confirmations: 0,
    gasPrice: 'auto',
    minBalance: hre.ethers.parseEther("0"),
    verifyContracts: false,
    maxFeePerGas: undefined,
    maxPriorityFeePerGas: undefined
  },
  
  // Testnet
  sepolia: {
    confirmations: 2,
    gasPrice: 'auto',
    minBalance: hre.ethers.parseEther("0.01"),
    verifyContracts: true,
    maxFeePerGas: undefined,
    maxPriorityFeePerGas: undefined
  },
  
  // Mainnet
  mainnet: {
    confirmations: 5,
    gasPrice: 'auto',
    minBalance: hre.ethers.parseEther("0.1"),
    verifyContracts: true,
    maxFeePerGas: hre.ethers.parseUnits("100", "gwei"), // 100 gwei max
    maxPriorityFeePerGas: hre.ethers.parseUnits("2", "gwei") // 2 gwei priority
  },
  
  // Polygon
  polygon: {
    confirmations: 3,
    gasPrice: 'auto',
    minBalance: hre.ethers.parseEther("1"),
    verifyContracts: true,
    maxFeePerGas: hre.ethers.parseUnits("50", "gwei"),
    maxPriorityFeePerGas: hre.ethers.parseUnits("50", "gwei")
  },
  
  // Arbitrum
  arbitrum: {
    confirmations: 3,
    gasPrice: 'auto',
    minBalance: hre.ethers.parseEther("0.01"),
    verifyContracts: true,
    // Arbitrum uses L1-style gas but with lower prices
    maxFeePerGas: hre.ethers.parseUnits("0.1", "gwei"),
    maxPriorityFeePerGas: hre.ethers.parseUnits("0", "gwei")
  }
};

// Contract-specific gas optimization
export const contractGasConfigs = {
  GameAssetNFT: {
    // Optimized compiler settings for NFT contract
    optimizationRuns: 200,
    // Estimated gas usage
    estimatedDeploymentGas: 3000000
  },
  GameLogic: {
    optimizationRuns: 1000,
    estimatedDeploymentGas: 2500000
  },
  Marketplace: {
    optimizationRuns: 1000,
    estimatedDeploymentGas: 2200000
  }
};

// Network-specific Etherscan API keys
export const etherscanConfigs = {
  sepolia: {
    apiKey: process.env.ETHERSCAN_API_KEY,
    apiUrl: "https://api-sepolia.etherscan.io/api"
  },
  mainnet: {
    apiKey: process.env.ETHERSCAN_API_KEY,
    apiUrl: "https://api.etherscan.io/api"
  },
  polygon: {
    apiKey: process.env.POLYGONSCAN_API_KEY,
    apiUrl: "https://api.polygonscan.com/api"
  },
  arbitrum: {
    apiKey: process.env.ARBISCAN_API_KEY,
    apiUrl: "https://api.arbiscan.io/api"
  }
};
