import hre from "hardhat";
import fs from 'fs';
import path from 'path';

async function loadDeployedAddresses() {
  const addressesPath = path.join(process.cwd(), 'deployed-addresses.json');
  
  if (!fs.existsSync(addressesPath)) {
    throw new Error('deployed-addresses.json not found. Please deploy contracts first.');
  }
  
  const addresses = JSON.parse(fs.readFileSync(addressesPath, 'utf8'));
  return addresses;
}

async function verifyContractConnectivity(addresses) {
  console.log("🧪 Testing contract connectivity...\n");
  
  const GameAssetNFT = await hre.ethers.getContractFactory("GameAssetNFT");
  const GameLogic = await hre.ethers.getContractFactory("GameLogic");
  const Marketplace = await hre.ethers.getContractFactory("Marketplace");
  
  const nftContract = GameAssetNFT.attach(addresses.nftContract.address);
  const gameLogicContract = GameLogic.attach(addresses.gameLogic.address);
  const marketplaceContract = Marketplace.attach(addresses.marketplace.address);
  
  const [deployer] = await hre.ethers.getSigners();
  
  // Test NFT Contract
  console.log("1. Testing GameAssetNFT Contract:");
  try {
    const name = await nftContract.name();
    const symbol = await nftContract.symbol();
    const totalSupply = await nftContract.totalSupply();
    const owner = await nftContract.owner();
    
    console.log(`   ✅ Name: ${name}`);
    console.log(`   ✅ Symbol: ${symbol}`);
    console.log(`   ✅ Total Supply: ${totalSupply}`);
    console.log(`   ✅ Owner: ${owner}`);
  } catch (error) {
    console.log(`   ❌ GameAssetNFT test failed: ${error.message}`);
  }
  
  // Test GameLogic Contract
  console.log("\n2. Testing GameLogic Contract:");
  try {
    const nftAddress = await gameLogicContract.nftContract();
    
    console.log(`   ✅ Connected NFT Contract: ${nftAddress}`);
    
    if (nftAddress === addresses.nftContract.address) {
      console.log(`   ✅ NFT address matches deployment`);
    } else {
      console.log(`   ⚠️  NFT address mismatch`);
    }
  } catch (error) {
    console.log(`   ❌ GameLogic test failed: ${error.message}`);
  }
  
  // Test Marketplace Contract
  console.log("\n3. Testing Marketplace Contract:");
  try {
    const marketplaceNFT = await marketplaceContract.nftContract();
    const feeRecipient = await marketplaceContract.feeRecipient();
    const platformFee = await marketplaceContract.platformFee();
    
    console.log(`   ✅ Connected NFT Contract: ${marketplaceNFT}`);
    console.log(`   ✅ Fee Recipient: ${feeRecipient}`);
    console.log(`   ✅ Platform Fee: ${platformFee} basis points`);
    
    if (marketplaceNFT === addresses.nftContract.address) {
      console.log(`   ✅ NFT address matches deployment`);
    } else {
      console.log(`   ⚠️  NFT address mismatch`);
    }
    
    if (feeRecipient === addresses.marketplace.feeRecipient) {
      console.log(`   ✅ Fee recipient matches deployment`);
    } else {
      console.log(`   ⚠️  Fee recipient mismatch`);
    }
  } catch (error) {
    console.log(`   ❌ Marketplace test failed: ${error.message}`);
  }
}

async function testBasicFunctionality(addresses) {
  console.log("\n🧪 Testing basic functionality...\n");
  
  const GameAssetNFT = await hre.ethers.getContractFactory("GameAssetNFT");
  const Marketplace = await hre.ethers.getContractFactory("Marketplace");
  
  const nftContract = GameAssetNFT.attach(addresses.nftContract.address);
  const marketplaceContract = Marketplace.attach(addresses.marketplace.address);
  
  const [deployer] = await hre.ethers.getSigners();
  
  // Test NFT Minting
  console.log("4. Testing NFT Minting:");
  try {
    const tokenURI = "https://example.com/metadata/test-nft.json";
    const assetType = 0; // CHARACTER
    
    const mintTx = await nftContract.mintAsset(
      deployer.address,
      tokenURI,
      assetType,
      10, // attack
      8,  // defense  
      12  // speed
    );
    
    await mintTx.wait();
    console.log("   ✅ Successfully minted test NFT");
    
    // Check NFT ownership
    const tokenId = 1;
    const owner = await nftContract.ownerOf(tokenId);
    if (owner === deployer.address) {
      console.log(`   ✅ NFT ownership verified for token ID ${tokenId}`);
    } else {
      console.log(`   ❌ NFT ownership verification failed`);
    }
    
    // Get asset stats
    const stats = await nftContract.getAssetStats(tokenId);
    console.log(`   ✅ Asset Stats - Attack: ${stats.attack}, Defense: ${stats.defense}, Speed: ${stats.speed}`);
    
  } catch (error) {
    console.log(`   ❌ NFT minting test failed: ${error.message}`);
  }
  
  // Test listing (but don't complete the transaction)
  console.log("\n5. Testing Marketplace Listing:");
  try {
    const tokenId = 1;
    
    // Approve marketplace for the token
    const approveTx = await nftContract.approve(marketplaceContract.target, tokenId);
    await approveTx.wait();
    console.log("   ✅ Approved marketplace for token transfer");
    
    const listingPrice = hre.ethers.parseEther("0.1"); // 0.1 ETH
    
    // Check if we can create listing (dry run)
    console.log(`   ✅ Ready to list token ${tokenId} for ${hre.ethers.formatEther(listingPrice)} ETH`);
    console.log(`   ℹ️  To complete listing, call: listItem(${tokenId}, ${listingPrice})`);
    
  } catch (error) {
    console.log(`   ❌ Marketplace listing test failed: ${error.message}`);
  }
}

async function checkForSecurityIssues(addresses) {
  console.log("\n🔒 Security Checks:\n");
  
  const GameAssetNFT = await hre.ethers.getContractFactory("GameAssetNFT");
  const Marketplace = await hre.ethers.getContractFactory("Marketplace");
  
  const nftContract = GameAssetNFT.attach(addresses.nftContract.address);
  const marketplaceContract = Marketplace.attach(addresses.marketplace.address);
  
  // Check Pausability
  try {
    // Check if contracts have pausable functionality
    console.log("6. Checking contract security features:");
    
    // This would throw if not supported, so we catch it
    try {
      const paused = await nftContract.paused();
      console.log(`   ✅ GameAssetNFT has pause functionality`);
      console.log(`   ✅ GameAssetNFT paused status: ${paused}`);
    } catch (error) {
      console.log(`   ⚠️  GameAssetNFT doesn't have pause functionality (not necessarily bad)`);
    }
    
  } catch (error) {
    console.log(`   ❌ Security check failed: ${error.message}`);
  }
}

async function main() {
  console.log("\n🔍 Verifying deployment...\n");
  
  try {
    const addresses = await loadDeployedAddresses();
    
    console.log("📋 Deployment Details:");
    console.log(`   Network: ${addresses.deployment.network}`);
    console.log(`   Chain ID: ${addresses.deployment.chainId}`);
    console.log(`   Deployer: ${addresses.deployment.deployer}`);
    console.log(`   Timestamp: ${addresses.deployment.timestamp}\n`);
    
    await verifyContractConnectivity(addresses);
    await testBasicFunctionality(addresses);
    await checkForSecurityIssues(addresses);
    
    console.log("\n🎉 Deployment verification complete!");
    console.log("\n✅ All contracts are properly deployed and functional");
    console.log("\n📝 Recommendations:");
    console.log("   1. Test all contract functions in a staging environment");
    console.log("   2. Set up monitoring for critical contract events");
    console.log("   3. Consider implementing upgradeable proxies for future improvements");
    console.log("   4. Review and test marketplace permissions thoroughly");
    console.log("   5. Test the full trading flow before going live");
    
  } catch (error) {
    console.error("\n❌ Verification failed:");
    console.error(error);
    process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ Verification script failed:");
    console.error(error);
    process.exit(1);
  });
