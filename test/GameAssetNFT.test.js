const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("GameAssetNFT", function () {
  let gameAssetNFT;
  let owner;
  let player1;
  let player2;

  beforeEach(async function () {
    [owner, player1, player2] = await ethers.getSigners();
    
    const GameAssetNFT = await ethers.getContractFactory("GameAssetNFT");
    gameAssetNFT = await GameAssetNFT.deploy();
    await gameAssetNFT.deployed();
  });

  describe("NFT Minting", function () {
    it("Should mint a character NFT with correct stats", async function () {
      const tx = await gameAssetNFT.mintAsset(
        player1.address,
        "ipfs://test-metadata",
        0, // CHARACTER
        75, // attack
        60, // defense
        50  // speed
      );
      
      const receipt = await tx.wait();
      expect(receipt.status).to.equal(1);
      
      const tokenId = 1;
      const stats = await gameAssetNFT.getAssetStats(tokenId);
      
      expect(stats.assetType).to.equal(0);
      expect(stats.attack).to.equal(75);
      expect(stats.defense).to.equal(60);
      expect(stats.speed).to.equal(50);
      expect(stats.level).to.equal(1);
      expect(stats.experience).to.equal(0);
    });

    it("Should mint different asset types", async function () {
      // Mint CHARACTER
      await gameAssetNFT.mintAsset(player1.address, "ipfs://char", 0, 80, 70, 60);
      
      // Mint CARD
      await gameAssetNFT.mintAsset(player1.address, "ipfs://card", 1, 90, 50, 80);
      
      const charStats = await gameAssetNFT.getAssetStats(1);
      const cardStats = await gameAssetNFT.getAssetStats(2);
      
      expect(charStats.assetType).to.equal(0);
      expect(cardStats.assetType).to.equal(1);
    });

    it("Should track ownership correctly", async function () {
      await gameAssetNFT.mintAsset(player1.address, "ipfs://test", 0, 70, 60, 50);
      
      expect(await gameAssetNFT.ownerOf(1)).to.equal(player1.address);
      expect(await gameAssetNFT.balanceOf(player1.address)).to.equal(1);
    });

    it("Should emit AssetMinted event", async function () {
      await expect(
        gameAssetNFT.mintAsset(player1.address, "ipfs://test", 0, 80, 70, 60)
      ).to.emit(gameAssetNFT, "AssetMinted")
       .withArgs(player1.address, 1, 0);
    });
  });

  describe("Asset Stats and Progression", function () {
    beforeEach(async function () {
      await gameAssetNFT.mintAsset(player1.address, "ipfs://test", 0, 75, 60, 50);
    });

    it("Should return correct asset stats", async function () {
      const stats = await gameAssetNFT.getAssetStats(1);
      
      expect(stats.assetType).to.equal(0);
      expect(stats.attack).to.equal(75);
      expect(stats.defense).to.equal(60);
      expect(stats.speed).to.equal(50);
      expect(stats.level).to.equal(1);
      expect(stats.experience).to.equal(0);
    });

    it("Should get owned assets for a player", async function () {
      await gameAssetNFT.mintAsset(player1.address, "ipfs://test2", 1, 80, 70, 60);
      
      const ownedAssets = await gameAssetNFT.getOwnedAssets(player1.address);
      expect(ownedAssets.length).to.equal(2);
      expect(ownedAssets[0]).to.equal(1);
      expect(ownedAssets[1]).to.equal(2);
    });

    it("Should handle multiple players' assets", async function () {
      await gameAssetNFT.mintAsset(player2.address, "ipfs://player2", 0, 85, 65, 55);
      
      const player1Assets = await gameAssetNFT.getOwnedAssets(player1.address);
      const player2Assets = await gameAssetNFT.getOwnedAssets(player2.address);
      
      expect(player1Assets.length).to.equal(1);
      expect(player2Assets.length).to.equal(1);
      expect(player1Assets[0]).to.equal(1);
      expect(player2Assets[0]).to.equal(2);
    });
  });

  describe("Transfer and Trading", function () {
    beforeEach(async function () {
      await gameAssetNFT.mintAsset(player1.address, "ipfs://test", 0, 75, 60, 50);
    });

    it("Should allow NFT transfer between players", async function () {
      await gameAssetNFT.connect(player1).transferFrom(player1.address, player2.address, 1);
      
      expect(await gameAssetNFT.ownerOf(1)).to.equal(player2.address);
      expect(await gameAssetNFT.balanceOf(player1.address)).to.equal(0);
      expect(await gameAssetNFT.balanceOf(player2.address)).to.equal(1);
      
      // Check owned assets after transfer
      const player1Assets = await gameAssetNFT.getOwnedAssets(player1.address);
      const player2Assets = await gameAssetNFT.getOwnedAssets(player2.address);
      
      expect(player1Assets.length).to.equal(0);
      expect(player2Assets[0]).to.equal(1);
    });

    it("Should require owner or approved address for transfer", async function () {
      await expect(
        gameAssetNFT.connect(player2).transferFrom(player1.address, player2.address, 1)
      ).to.be.revertedWith("ERC721: caller is not token owner or approved");
    });

    it("Should allow approval and transfer", async function () {
      await gameAssetNFT.connect(player1).approve(player2.address, 1);
      
      await gameAssetNFT.connect(player2).transferFrom(player1.address, player2.address, 1);
      
      expect(await gameAssetNFT.ownerOf(1)).to.equal(player2.address);
    });

    it("Should maintain stats after transfer", async function () {
      await gameAssetNFT.connect(player1).transferFrom(player1.address, player2.address, 1);
      
      const stats = await gameAssetNFT.getAssetStats(1);
      expect(stats.attack).to.equal(75);
      expect(stats.defense).to.equal(60);
      expect(stats.speed).to.equal(50);
    });
  });

  describe("Edge Cases", function () {
    it("Should handle zero stats", async function () {
      await gameAssetNFT.mintAsset(player1.address, "ipfs://test", 0, 0, 0, 0);
      
      const stats = await gameAssetNFT.getAssetStats(1);
      expect(stats.attack).to.equal(0);
      expect(stats.defense).to.equal(0);
      expect(stats.speed).to.equal(0);
    });

    it("Should handle maximum stats", async function () {
      const maxUint256 = ethers.constants.MaxUint256;
      await gameAssetNFT.mintAsset(player1.address, "ipfs://test", 0, maxUint256, maxUint256, maxUint256);
      
      const stats = await gameAssetNFT.getAssetStats(1);
      expect(stats.attack).to.equal(maxUint256);
      expect(stats.defense).to.equal(maxUint256);
      expect(stats.speed).to.equal(maxUint256);
    });

    it("Should revert for non-existent token", async function () {
      await expect(
        gameAssetNFT.getAssetStats(999)
      ).to.be.reverted;
    });
  });
});
