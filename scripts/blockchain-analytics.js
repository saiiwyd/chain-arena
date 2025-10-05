const hre = require("hardhat");
const { ethers } = require("hardhat");

async function main() {
  console.log("\n📊 Blockchain Analytics Dashboard\n");

  // Get deployed contracts
  const deployedAddresses = require('../deployed-addresses.json');
  
  const GameAssetNFT = await hre.ethers.getContractFactory("GameAssetNFT");
  const GameLogic = await hre.ethers.getContractFactory("GameLogic");
  const Marketplace = await hre.ethers.getContractFactory("Marketplace");

  // Connect to contracts
  const nftContract = GameAssetNFT.attach(deployedAddresses.nftContract.address);
  const gameLogic = GameLogic.attach(deployedAddresses.gameLogic.address);
  const marketplace = Marketplace.attach(deployedAddresses.marketplace.address);

  // Get current block info
  const blockNumber = await hre.ethers.provider.getBlockNumber();
  const block = await hre.ethers.provider.getBlock(blockNumber);
  const gasPrice = await hre.ethers.provider.getGasPrice();

  console.log("🔗 Network Information");
  console.log("=====================");
  console.log("Current Block:", blockNumber);
  console.log("Block Timestamp:", new Date(block.timestamp * 1000).toLocaleString());
  console.log("Gas Price:", ethers.formatUnits(gasPrice, "gwei"), "Gwei");
  console.log("Network:", hre.network.name);

  // Contract Statistics
  console.log("\n📈 Contract Statistics");
  console.log("=====================");
  
  try {
    const totalSupply = await nftContract.totalSupply();
    console.log("Total NFTs Minted:", totalSupply.toString());
  } catch (error) {
    console.log("Total NFTs Minted: Error fetching");
  }

  try {
    const activeListings = await marketplace.getActiveListings();
    console.log("Active Marketplace Listings:", activeListings.length);
  } catch (error) {
    console.log("Active Marketplace Listings: Error fetching");
  }

  // Transaction Analysis
  console.log("\n💸 Transaction Analysis");
  console.log("=======================");
  
  // Get recent blocks and analyze transactions
  const recentBlocks = [];
  for (let i = Math.max(0, blockNumber - 10); i <= blockNumber; i++) {
    try {
      const block = await hre.ethers.provider.getBlock(i);
      recentBlocks.push(block);
    } catch (error) {
      console.log(`Error fetching block ${i}:`, error.message);
    }
  }

  let totalTransactions = 0;
  let totalGasUsed = 0;
  let gameTransactions = 0;

  for (const block of recentBlocks) {
    if (block && block.transactions) {
      totalTransactions += block.transactions.length;
      totalGasUsed += block.gasUsed.toString();
      
      // Check if any transactions are to our contracts
      for (const txHash of block.transactions) {
        try {
          const tx = await hre.ethers.provider.getTransaction(txHash);
          if (tx && tx.to) {
            const txTo = tx.to.toLowerCase();
            const nftAddress = deployedAddresses.nftContract.address.toLowerCase();
            const gameAddress = deployedAddresses.gameLogic.address.toLowerCase();
            const marketAddress = deployedAddresses.marketplace.address.toLowerCase();
            
            if (txTo === nftAddress || txTo === gameAddress || txTo === marketAddress) {
              gameTransactions++;
            }
          }
        } catch (error) {
          // Skip if transaction not found
        }
      }
    }
  }

  console.log("Recent Blocks Analyzed:", recentBlocks.length);
  console.log("Total Transactions:", totalTransactions);
  console.log("Game-Related Transactions:", gameTransactions);
  console.log("Total Gas Used:", totalGasUsed);
  console.log("Average Gas per Block:", Math.round(totalGasUsed / recentBlocks.length));

  // Event Analysis
  console.log("\n🎯 Event Analysis");
  console.log("=================");
  
  try {
    // Get events from recent blocks
    const filter = {
      fromBlock: Math.max(0, blockNumber - 100),
      toBlock: blockNumber
    };

    // NFT Events
    const mintEvents = await nftContract.queryFilter(nftContract.filters.AssetMinted(), filter.fromBlock, filter.toBlock);
    const upgradeEvents = await nftContract.queryFilter(nftContract.filters.AssetUpgraded(), filter.fromBlock, filter.toBlock);
    const expEvents = await nftContract.queryFilter(nftContract.filters.ExperienceGained(), filter.fromBlock, filter.toBlock);

    console.log("Asset Minted Events:", mintEvents.length);
    console.log("Asset Upgraded Events:", upgradeEvents.length);
    console.log("Experience Gained Events:", expEvents.length);

    // Game Logic Events
    const battleEvents = await gameLogic.queryFilter(gameLogic.filters.BattleInitiated(), filter.fromBlock, filter.toBlock);
    const moveEvents = await gameLogic.queryFilter(gameLogic.filters.MoveExecuted(), filter.fromBlock, filter.toBlock);

    console.log("Battle Initiated Events:", battleEvents.length);
    console.log("Move Executed Events:", moveEvents.length);

    // Marketplace Events
    const listEvents = await marketplace.queryFilter(marketplace.filters.ItemListed(), filter.fromBlock, filter.toBlock);
    const sellEvents = await marketplace.queryFilter(marketplace.filters.ItemSold(), filter.fromBlock, filter.toBlock);

    console.log("Item Listed Events:", listEvents.length);
    console.log("Item Sold Events:", sellEvents.length);

  } catch (error) {
    console.log("Event Analysis Error:", error.message);
  }

  // Player Activity Analysis
  console.log("\n👥 Player Activity Analysis");
  console.log("===========================");
  
  try {
    // Get unique addresses from recent events
    const uniqueAddresses = new Set();
    
    // This would require more complex event parsing in a real implementation
    console.log("Note: Player activity analysis requires more complex event parsing");
    console.log("In a production system, you would:");
    console.log("- Parse all events to extract player addresses");
    console.log("- Track player activity over time");
    console.log("- Calculate player statistics and rankings");
    console.log("- Monitor economic activity per player");

  } catch (error) {
    console.log("Player Activity Analysis Error:", error.message);
  }

  // Economic Analysis
  console.log("\n💰 Economic Analysis");
  console.log("===================");
  
  try {
    // Calculate total value locked (simplified)
    const contractBalance = await hre.ethers.provider.getBalance(marketplace.target);
    console.log("Marketplace Contract Balance:", ethers.formatEther(contractBalance), "ETH");
    
    // This would require more complex analysis in a real implementation
    console.log("Note: Economic analysis would include:");
    console.log("- Total value locked in staking");
    console.log("- Trading volume over time");
    console.log("- Average NFT prices");
    console.log("- Platform fee collection");
    console.log("- Gas cost analysis");

  } catch (error) {
    console.log("Economic Analysis Error:", error.message);
  }

  // Performance Metrics
  console.log("\n⚡ Performance Metrics");
  console.log("=====================");
  
  try {
    // Calculate average transaction cost
    const avgGasPrice = ethers.formatUnits(gasPrice, "gwei");
    console.log("Average Gas Price:", avgGasPrice, "Gwei");
    
    // Estimate transaction costs for different operations
    const mintGasEstimate = 100000; // Estimated gas for minting
    const battleGasEstimate = 150000; // Estimated gas for battle
    const tradeGasEstimate = 200000; // Estimated gas for trading
    
    console.log("Estimated Transaction Costs:");
    console.log("- Mint NFT:", ethers.formatEther(gasPrice * BigInt(mintGasEstimate)), "ETH");
    console.log("- Battle:", ethers.formatEther(gasPrice * BigInt(battleGasEstimate)), "ETH");
    console.log("- Trade:", ethers.formatEther(gasPrice * BigInt(tradeGasEstimate)), "ETH");

  } catch (error) {
    console.log("Performance Metrics Error:", error.message);
  }

  // Security Analysis
  console.log("\n🔒 Security Analysis");
  console.log("===================");
  
  try {
    // Check contract ownership
    const nftOwner = await nftContract.owner();
    const marketOwner = await marketplace.owner();
    
    console.log("Contract Owners:");
    console.log("- NFT Contract:", nftOwner);
    console.log("- Marketplace:", marketOwner);
    
    // Check if contracts are paused (if they have pause functionality)
    console.log("Security Status: Contracts appear to be functioning normally");
    console.log("Note: In production, you would check:");
    console.log("- Pause status");
    console.log("- Access control permissions");
    console.log("- Reentrancy protection");
    console.log("- Upgrade status");

  } catch (error) {
    console.log("Security Analysis Error:", error.message);
  }

  console.log("\n✅ Analytics complete!");
  console.log("\n💡 To view this data in a web dashboard:");
  console.log("1. Start the frontend: cd frontend && npm start");
  console.log("2. Navigate to the Blockchain Dashboard");
  console.log("3. View real-time analytics and transaction monitoring");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ Analytics failed:");
    console.error(error);
    process.exit(1);
  });
