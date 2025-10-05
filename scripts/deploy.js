const hre = require("hardhat");
const fs = require('fs');
const path = require('path');

async function main() {
  console.log("\n🚀 Starting deployment...\n");

  // Get the contract factories
  const GameAssetNFT = await hre.ethers.getContractFactory("GameAssetNFT");
  const GameLogic = await hre.ethers.getContractFactory("GameLogic");
  const Marketplace = await hre.ethers.getContractFactory("Marketplace");

  // Get deployer
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with account:", deployer.address);
  console.log("Account balance:", hre.ethers.formatEther(await deployer.provider.getBalance(deployer.address)), "ETH");

  // Deploy GameAssetNFT
  console.log("\n📦 Deploying GameAssetNFT...");
  const gameAssetNFT = await GameAssetNFT.deploy();
  await gameAssetNFT.waitForDeployment();
  const nftAddress = await gameAssetNFT.getAddress();
  console.log("✅ GameAssetNFT deployed to:", nftAddress);

  // Deploy GameLogic
  console.log("\n📦 Deploying GameLogic...");
  const gameLogic = await GameLogic.deploy(nftAddress);
  await gameLogic.waitForDeployment();
  const gameLogicAddress = await gameLogic.getAddress();
  console.log("✅ GameLogic deployed to:", gameLogicAddress);

  // Deploy Marketplace
  console.log("\n📦 Deploying Marketplace...");
  const marketplace = await Marketplace.deploy(nftAddress, deployer.address);
  await marketplace.waitForDeployment();
  const marketplaceAddress = await marketplace.getAddress();
  console.log("✅ Marketplace deployed to:", marketplaceAddress);

  // Test minting to get sample transaction hash
  console.log("\n🧪 Testing NFT minting...");
  const mintTx = await gameAssetNFT.mintAsset(
    deployer.address,
    "ipfs://QmSampleMetadata",
    0, // CHARACTER
    75, // attack
    60, // defense
    50  // speed
  );
  const mintReceipt = await mintTx.wait();
  console.log("✅ Sample mint transaction:", mintTx.hash);

  // Test battle if assets are spawned
  console.log("\n⚔️ Testing battle system...");
  let battleTx = null;
  try {
    await gameLogic.spawnAsset(1, 5, 5);
    await gameAssetNFT.mintAsset(deployer.address, "ipfs://QmSampleMetadata2", 0, 80, 65, 55);
    await gameLogic.spawnAsset(2, 6, 6);
    
    battleTx = await gameLogic.initiateBattle(1, 2);
    const battleReceipt = await battleTx.wait();
    console.log("✅ Sample battle transaction:", battleTx.hash);
  } catch (error) {
    console.log("⚠️ Battle test skipped:", error.message);
  }

  // Test marketplace listing
  console.log("\n💱 Testing marketplace...");
  let listTx = null;
  try {
    await gameAssetNFT.approve(marketplaceAddress, 1);
    listTx = await marketplace.listItem(1, hre.ethers.parseEther("0.1"));
    const listReceipt = await listTx.wait();
    console.log("✅ Sample listing transaction:", listTx.hash);
  } catch (error) {
    console.log("⚠️ Marketplace test skipped:", error.message);
  }

  // Save addresses with sample transactions
  const addresses = {
    nftContract: {
      address: nftAddress,
      name: "GameAssetNFT"
    },
    gameLogic: {
      address: gameLogicAddress,
      name: "GameLogic",
      nftContract: nftAddress
    },
    marketplace: {
      address: marketplaceAddress,
      name: "Marketplace",
      nftContract: nftAddress,
      feeRecipient: deployer.address
    },
    deployment: {
      network: hre.network.name,
      chainId: hre.network.config.chainId,
      deployer: deployer.address,
      timestamp: new Date().toISOString(),
      blockNumber: await hre.ethers.provider.getBlockNumber()
    },
    sampleTransactions: {
      mint: mintTx.hash,
      battle: battleTx?.hash || "N/A",
      listing: listTx?.hash || "N/A"
    }
  };
  
  const outputPath = path.join(process.cwd(), 'deployed-addresses.json');
  fs.writeFileSync(outputPath, JSON.stringify(addresses, null, 2));

  console.log("\n🎉 Deployment complete!");
  console.log("\n📋 Contract Addresses:");
  console.log("   GameAssetNFT:", nftAddress);
  console.log("   GameLogic:", gameLogicAddress);
  console.log("   Marketplace:", marketplaceAddress);
  
  console.log("\n🔗 Sample Transaction Hashes:");
  console.log("   Mint:", addresses.sampleTransactions.mint);
  console.log("   Battle:", addresses.sampleTransactions.battle);
  console.log("   Listing:", addresses.sampleTransactions.listing);

  console.log(`\n💾 Addresses saved to: ${outputPath}`);
  
  // Generate environment variables
  console.log("\n🔧 Environment Variables for Frontend:");
  console.log(`REACT_APP_NETWORK=${hre.network.name}`);
  console.log(`REACT_APP_CHAIN_ID=${hre.network.config.chainId}`);
  console.log(`REACT_APP_NFT_CONTRACT=${nftAddress}`);
  console.log(`REACT_APP_GAME_LOGIC_CONTRACT=${gameLogicAddress}`);
  console.log(`REACT_APP_MARKETPLACE_CONTRACT=${marketplaceAddress}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ Deployment failed:");
    console.error(error);
    process.exit(1);
  });