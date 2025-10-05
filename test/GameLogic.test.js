const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("GameLogic", function () {
  let gameAssetNFT;
  let gameLogic;
  let owner;
  let player1;
  let player2;

  beforeEach(async function () {
    [owner, player1, player2] = await ethers.getSigners();
    
    // Deploy NFT contract
    const GameAssetNFT = await ethers.getContractFactory("GameAssetNFT");
    gameAssetNFT = await GameAssetNFT.deploy();
    await gameAssetNFT.deployed();
    
    // Deploy GameLogic contract
    const GameLogic = await ethers.getContractFactory("GameLogic");
    gameLogic = await GameLogic.deploy(gameAssetNFT.address);
    await gameLogic.deployed();
  });

  describe("Asset Spawning", function () {
    beforeEach(async function () {
      // Mint assets for testing
      await gameAssetNFT.mintAsset(player1.address, "ipfs://char1", 0, 75, 60, 50);
      await gameAssetNFT.mintAsset(player2.address, "ipfs://char2", 0, 80, 65, 55);
    });

    it("Should spawn asset at specified position", async function () {
      await gameLogic.connect(player1).spawnAsset(1, 5, 10);
      
      const position = await gameLogic.assetPositions(1);
      expect(position.x).to.equal(5);
      expect(position.y).to.equal(10);
      expect(position.exists).to.be.true;
    });

    it("Should emit AssetSpawned event", async function () {
      await expect(
        gameLogic.connect(player1).spawnAsset(1, 3, 7)
      ).to.emit(gameLogic, "AssetSpawned")
       .withArgs(1, 3, 7);
    });

    it("Should only allow asset owner to spawn", async function () {
      await expect(
        gameLogic.connect(player2).spawnAsset(1, 5, 10)
      ).to.be.revertedWith("Not asset owner");
    });

    it("Should prevent spawning already spawned asset", async function () {
      await gameLogic.connect(player1).spawnAsset(1, 5, 10);
      
      await expect(
        gameLogic.connect(player1).spawnAsset(1, 8, 12)
      ).to.be.revertedWith("Asset already spawned");
    });
  });

  describe("Battle System", function () {
    beforeEach(async function () {
      // Mint and spawn assets
      await gameAssetNFT.mintAsset(player1.address, "ipfs://char1", 0, 75, 60, 50);
      await gameAssetNFT.mintAsset(player2.address, "ipfs://char2", 0, 80, 65, 55);
      
      await gameLogic.connect(player1).spawnAsset(1, 5, 5);
      await gameLogic.connect(player2).spawnAsset(2, 6, 6);
    });

    it("Should initiate battle between two assets", async function () {
      const tx = await gameLogic.connect(player1).initiateBattle(1, 2);
      const receipt = await tx.wait();
      
      expect(receipt.status).to.equal(1);
      
      const battle = await gameLogic.getBattle(1);
      expect(battle.battleId).to.equal(1);
      expect(battle.player1).to.equal(player1.address);
      expect(battle.player2).to.equal(player2.address);
      expect(battle.asset1).to.equal(1);
      expect(battle.asset2).to.equal(2);
      expect(battle.resolved).to.be.false;
    });

    it("Should emit BattleInitiated event", async function () {
      await expect(
        gameLogic.connect(player1).initiateBattle(1, 2)
      ).to.emit(gameLogic, "BattleInitiated")
       .withArgs(1, player1.address, player2.address, 1, 2);
    });

    it("Should resolve battle and determine winner", async function () {
      // Initiate battle
      await gameLogic.connect(player1).initiateBattle(1, 2);
      
      // Resolve battle
      const tx = await gameLogic.connect(player1).resolveBattle(1);
      const receipt = await tx.wait();
      
      expect(receipt.status).to.equal(1);
      
      const battle = await gameLogic.getBattle(1);
      expect(battle.resolved).to.be.true;
      expect(battle.winner).to.not.equal(ethers.constants.AddressZero);
    });

    it("Should emit BattleResolved event", async function () {
      await gameLogic.connect(player1).initiateBattle(1, 2);
      
      await expect(
        gameLogic.connect(player1).resolveBattle(1)
      ).to.emit(gameLogic, "BattleResolved");
    });

    it("Should require spawned assets for battle", async function () {
      // Mint new asset but don't spawn it
      await gameAssetNFT.mintAsset(player1.address, "ipfs://char3", 0, 70, 55, 45);
      
      await expect(
        gameLogic.connect(player1).initiateBattle(1, 3)
      ).to.be.reverted;
    });

    it("Should not allow asset to battle itself", async function () {
      await expect(
        gameLogic.connect(player1).initiateBattle(1, 1)
      ).to.be.reverted;
    });
  });

  describe("Move System", function () {
    beforeEach(async function () {
      await gameAssetNFT.mintAsset(player1.address, "ipfs://char1", 0, 75, 60, 50);
      await gameLogic.connect(player1).spawnAsset(1, 5, 5);
    });

    it("Should execute move and update position", async function () {
      await gameLogic.connect(player1).executeMove(1, 8, 12);
      
      const position = await gameLogic.assetPositions(1);
      expect(position.x).to.equal(8);
      expect(position.y).to.equal(12);
    });

    it("Should emit MoveExecuted event", async function () {
      await expect(
        gameLogic.connect(player1).executeMove(1, 7, 9)
      ).to.emit(gameLogic, "MoveExecuted")
       .withArgs(1, player1.address, 1, 8, 12); // from previous position
    });

    it("Should only allow asset owner to move", async function () {
      await expect(
        gameLogic.connect(player2).executeMove(1, 10, 15)
      ).to.be.revertedWith("Not asset owner");
    });

    it("Should require spawned asset for movement", async function () {
      await gameAssetNFT.mintAsset(player1.address, "ipfs://char2", 0, 70, 55, 45);
      
      await expect(
        gameLogic.connect(player1).executeMove(2, 5, 5)
      ).to.be.revertedWith("Asset not spawned");
    });
  });

  describe("Battle Counter and Move Counter", function () {
    it("Should increment battle counter", async function () {
      await gameAssetNFT.mintAsset(player1.address, "ipfs://char1", 0, 75, 60, 50);
      await gameAssetNFT.mintAsset(player2.address, "ipfs://char2", 0, 80, 65, 55);
      
      await gameLogic.connect(player1).spawnAsset(1, 5, 5);
      await gameLogic.connect(player2).spawnAsset(2, 6, 6);
      
      await gameLogic.connect(player1).initiateBattle(1, 2);
      
      expect(await gameLogic.battleCounter()).to.equal(1);
    });

    it("Should increment move counter", async function () {
      await gameAssetNFT.mintAsset(player1.address, "ipfs://char1", 0, 75, 60, 50);
      await gameLogic.connect(player1).spawnAsset(1, 5, 5);
      
      await gameLogic.connect(player1).executeMove(1, 8, 12);
      
      expect(await gameLogic.moveCounter()).to.equal(1);
    });
  });

  describe("Edge Cases", function () {
    it("Should handle non-existent battle", async function () {
      await expect(
        gameLogic.connect(player1).resolveBattle(999)
      ).to.be.reverted;
    });

    it("Should handle zero coordinates", async function () {
      await gameAssetNFT.mintAsset(player1.address, "ipfs://char1", 0, 75, 60, 50);
      
      await gameLogic.connect(player1).spawnAsset(1, 0, 0);
      
      const position = await gameLogic.assetPositions(1);
      expect(position.x).to.equal(0);
      expect(position.y).to.equal(0);
    });

    it("Should handle maximum coordinates", async function () {
      const maxUint256 = ethers.constants.MaxUint256;
      
      await gameAssetNFT.mintAsset(player1.address, "ipfs://char1", 0, 75, 60, 50);
      await gameLogic.connect(player1).spawnAsset(1, maxUint256, maxUint256);
      
      const position = await gameLogic.assetPositions(1);
      expect(position.x).to.equal(maxUint256);
      expect(position.y).to.equal(maxUint256);
    });
  });
});
