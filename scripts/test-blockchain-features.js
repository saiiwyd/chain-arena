const hre = require("hardhat");
const { ethers } = require("hardhat");

async function main() {
  console.log("\n🧪 Starting Blockchain Features Test Suite\n");

  // Get deployed contracts
  const deployedAddresses = require('../deployed-addresses.json');
  
  const GameAssetNFT = await hre.ethers.getContractFactory("GameAssetNFT");
  const GameLogic = await hre.ethers.getContractFactory("GameLogic");
  const Marketplace = await hre.ethers.getContractFactory("Marketplace");
  const GameGovernance = await hre.ethers.getContractFactory("GameGovernance");
  const GameStaking = await hre.ethers.getContractFactory("GameStaking");
  const GameAchievements = await hre.ethers.getContractFactory("GameAchievements");

  // Connect to contracts
  const nftContract = GameAssetNFT.attach(deployedAddresses.nftContract.address);
  const gameLogic = GameLogic.attach(deployedAddresses.gameLogic.address);
  const marketplace = Marketplace.attach(deployedAddresses.marketplace.address);
  
  // Deploy new contracts
  console.log("📦 Deploying additional contracts...");
  const governance = await GameGovernance.deploy();
  await governance.waitForDeployment();
  const governanceAddress = await governance.getAddress();
  console.log("✅ GameGovernance deployed to:", governanceAddress);

  const staking = await GameStaking.deploy(deployedAddresses.nftContract.address);
  await staking.waitForDeployment();
  const stakingAddress = await staking.getAddress();
  console.log("✅ GameStaking deployed to:", stakingAddress);

  const achievements = await GameAchievements.deploy(deployedAddresses.nftContract.address);
  await achievements.waitForDeployment();
  const achievementsAddress = await achievements.getAddress();
  console.log("✅ GameAchievements deployed to:", achievementsAddress);

  const [deployer, player1, player2] = await hre.ethers.getSigners();
  
  console.log("\n🎮 Starting Game Simulation...\n");

  // Test 1: NFT Minting and Stats
  console.log("1️⃣ Testing NFT Minting and Stats");
  console.log("=====================================");
  
  const mintTx1 = await nftContract.connect(player1).mintAsset(
    player1.address,
    "ipfs://QmTestMetadata1",
    0, // CHARACTER
    75, // attack
    60, // defense
    50  // speed
  );
  await mintTx1.wait();
  console.log("✅ Player1 minted NFT #1");

  const mintTx2 = await nftContract.connect(player2).mintAsset(
    player2.address,
    "ipfs://QmTestMetadata2",
    1, // CARD
    80, // attack
    70, // defense
    45  // speed
  );
  await mintTx2.wait();
  console.log("✅ Player2 minted NFT #2");

  // Get asset stats
  const stats1 = await nftContract.getAssetStats(1);
  const stats2 = await nftContract.getAssetStats(2);
  console.log("📊 NFT #1 Stats:", {
    type: stats1.assetType.toString(),
    attack: stats1.attack.toString(),
    defense: stats1.defense.toString(),
    speed: stats1.speed.toString(),
    level: stats1.level.toString(),
    experience: stats1.experience.toString()
  });

  // Test 2: Battle System
  console.log("\n2️⃣ Testing Battle System");
  console.log("==========================");
  
  // Spawn assets for battle
  await gameLogic.connect(player1).spawnAsset(1, 5, 5);
  console.log("✅ Player1 spawned NFT #1 at (5,5)");
  
  await gameLogic.connect(player2).spawnAsset(2, 6, 6);
  console.log("✅ Player2 spawned NFT #2 at (6,6)");

  // Initiate battle
  const battleTx = await gameLogic.connect(player1).initiateBattle(1, 2);
  await battleTx.wait();
  console.log("⚔️ Battle initiated between NFT #1 and #2");

  // Resolve battle
  const resolveTx = await gameLogic.connect(player1).resolveBattle(1);
  await resolveTx.wait();
  console.log("🏆 Battle resolved!");

  // Check updated stats
  const updatedStats1 = await nftContract.getAssetStats(1);
  console.log("📈 NFT #1 updated stats:", {
    level: updatedStats1.level.toString(),
    experience: updatedStats1.experience.toString()
  });

  // Test 3: Marketplace Trading
  console.log("\n3️⃣ Testing Marketplace Trading");
  console.log("=================================");
  
  // Approve marketplace
  await nftContract.connect(player1).approve(marketplace.target, 1);
  console.log("✅ Player1 approved marketplace for NFT #1");

  // List NFT for sale
  const listTx = await marketplace.connect(player1).listItem(1, ethers.parseEther("0.1"));
  await listTx.wait();
  console.log("💰 NFT #1 listed for 0.1 ETH");

  // Buy NFT
  const buyTx = await marketplace.connect(player2).buyItem(1, { value: ethers.parseEther("0.1") });
  await buyTx.wait();
  console.log("🛒 Player2 bought NFT #1 for 0.1 ETH");

  // Verify ownership change
  const newOwner = await nftContract.ownerOf(1);
  console.log("👤 New owner of NFT #1:", newOwner);

  // Test 4: Staking System
  console.log("\n4️⃣ Testing Staking System");
  console.log("===========================");
  
  // Mint another NFT for staking
  const mintTx3 = await nftContract.connect(player1).mintAsset(
    player1.address,
    "ipfs://QmTestMetadata3",
    2, // LAND
    50, // attack
    80, // defense
    30  // speed
  );
  await mintTx3.wait();
  console.log("✅ Player1 minted NFT #3 for staking");

  // Approve staking contract
  await nftContract.connect(player1).approve(staking.target, 3);
  console.log("✅ Player1 approved staking contract for NFT #3");

  // Stake NFT
  const stakeTx = await staking.connect(player1).stakeNFT(3, 1);
  await stakeTx.wait();
  console.log("🔒 NFT #3 staked in pool #1");

  // Check staking info
  const stakeInfo = await staking.getStakeInfo(3);
  console.log("📊 Staking info:", {
    owner: stakeInfo.owner,
    stakedAt: stakeInfo.stakedAt.toString(),
    isActive: stakeInfo.isActive
  });

  // Test 5: Achievement System
  console.log("\n5️⃣ Testing Achievement System");
  console.log("===============================");
  
  // Update player stats to trigger achievements
  await achievements.connect(player1).updatePlayerStats(player1.address, "battlesWon", 1);
  console.log("✅ Updated Player1 battle stats");

  await achievements.connect(player1).updatePlayerStats(player1.address, "nftsMinted", 2);
  console.log("✅ Updated Player1 minting stats");

  // Check achievements
  const playerAchievements = await achievements.getPlayerAchievements(player1.address);
  console.log("🏆 Player1 achievements:", playerAchievements.map(a => a.toString()));

  // Test 6: Governance System
  console.log("\n6️⃣ Testing Governance System");
  console.log("=============================");
  
  // Update voting power
  await governance.connect(deployer).updateVotingPower(player1.address, 2);
  console.log("🗳️ Updated Player1 voting power");

  // Create proposal
  const proposalTx = await governance.connect(player1).createProposal(
    "Increase Battle Rewards",
    "Proposal to increase battle reward experience from 50 to 75",
    75, // battleRewardExp
    100, // levelUpExpRequired
    30,  // marketplaceFee
    10,  // maxAssetsPerPlayer
    true // newPlayerMintingEnabled
  );
  await proposalTx.wait();
  console.log("📝 Proposal created: 'Increase Battle Rewards'");

  // Vote on proposal
  const voteTx = await governance.connect(player1).vote(1, true);
  await voteTx.wait();
  console.log("✅ Player1 voted FOR the proposal");

  // Test 7: Event Monitoring
  console.log("\n7️⃣ Testing Event Monitoring");
  console.log("=============================");
  
  // Listen for events
  console.log("👂 Listening for events...");
  
  nftContract.on("AssetMinted", (owner, tokenId, assetType) => {
    console.log(`🎉 Event: AssetMinted - Owner: ${owner}, TokenId: ${tokenId}, Type: ${assetType}`);
  });

  gameLogic.on("BattleResolved", (battleId, winner, expGained) => {
    console.log(`🎉 Event: BattleResolved - BattleId: ${battleId}, Winner: ${winner}, Exp: ${expGained}`);
  });

  marketplace.on("ItemSold", (listingId, buyer, price) => {
    console.log(`🎉 Event: ItemSold - ListingId: ${listingId}, Buyer: ${buyer}, Price: ${price}`);
  });

  // Test 8: Transaction Analysis
  console.log("\n8️⃣ Transaction Analysis");
  console.log("========================");
  
  const blockNumber = await hre.ethers.provider.getBlockNumber();
  console.log("📊 Current block number:", blockNumber);
  
  const gasPrice = await hre.ethers.provider.getGasPrice();
  console.log("⛽ Current gas price:", ethers.formatUnits(gasPrice, "gwei"), "Gwei");
  
  const balance1 = await hre.ethers.provider.getBalance(player1.address);
  const balance2 = await hre.ethers.provider.getBalance(player2.address);
  console.log("💰 Player1 balance:", ethers.formatEther(balance1), "ETH");
  console.log("💰 Player2 balance:", ethers.formatEther(balance2), "ETH");

  // Test 9: Contract State Verification
  console.log("\n9️⃣ Contract State Verification");
  console.log("===============================");
  
  const totalSupply = await nftContract.totalSupply();
  console.log("📦 Total NFT supply:", totalSupply.toString());
  
  const activeListings = await marketplace.getActiveListings();
  console.log("🏪 Active marketplace listings:", activeListings.length);
  
  const userStakes = await staking.getUserStakes(player1.address);
  console.log("🔒 Player1 staked NFTs:", userStakes.map(s => s.toString()));

  console.log("\n🎉 All tests completed successfully!");
  console.log("\n📋 Summary of Deployed Contracts:");
  console.log("   GameAssetNFT:", deployedAddresses.nftContract.address);
  console.log("   GameLogic:", deployedAddresses.gameLogic.address);
  console.log("   Marketplace:", deployedAddresses.marketplace.address);
  console.log("   GameGovernance:", governanceAddress);
  console.log("   GameStaking:", stakingAddress);
  console.log("   GameAchievements:", achievementsAddress);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ Test failed:");
    console.error(error);
    process.exit(1);
  });
