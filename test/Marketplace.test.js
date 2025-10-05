const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Marketplace", function () {
  let gameAssetNFT;
  let marketplace;
  let owner;
  let seller;
  let buyer;

  beforeEach(async function () {
    [owner, seller, buyer] = await ethers.getSigners();
    
    // Deploy NFT contract
    const GameAssetNFT = await ethers.getContractFactory("GameAssetNFT");
    gameAssetNFT = await GameAssetNFT.deploy();
    await gameAssetNFT.deployed();
    
    // Deploy Marketplace contract
    const Marketplace = await ethers.getContractFactory("Marketplace");
    marketplace = await Marketplace.deploy(gameAssetNFT.address);
    await marketplace.deployed();
  });

  describe("Listing NFTs for Sale", function () {
    beforeEach(async function () {
      // Mint NFT for seller
      await gameAssetNFT.mintAsset(seller.address, "ipfs://char1", 0, 75, 60, 50);
    });

    it("Should list NFT for sale", async function () {
      const tokenId = 1;
      const price = ethers.utils.parseEther("1.0"); // 1 ETH
      
      // Approve marketplace
      await gameAssetNFT.connect(seller).approve(marketplace.address, tokenId);
      
      // List for sale
      const tx = await marketplace.connect(seller).listItem(tokenId, price);
      const receipt = await tx.wait();
      
      expect(receipt.status).to.equal(1);
      
      const listing = await marketplace.listings(1);
      expect(listing.seller).to.equal(seller.address);
      expect(listing.tokenId).to.equal(tokenId);
      expect(listing.price).to.equal(price);
      expect(listing.active).to.be.true;
    });

    it("Should emit ItemListed event", async function () {
      const tokenId = 1;
      const price = ethers.utils.parseEther("0.5");
      
      await gameAssetNFT.connect(seller).approve(marketplace.address, tokenId);
      
      await expect(
        marketplace.connect(seller).listItem(tokenId, price)
      ).to.emit(marketplace, "ItemListed")
       .withArgs(1, seller.address, tokenId, price);
    });

    it("Should require NFT owner to list", async function () {
      const tokenId = 1;
      const price = ethers.utils.parseEther("1.0");
      
      await expect(
        marketplace.connect(buyer).listItem(tokenId, price)
      ).to.be.revertedWith("Not token owner");
    });

    it("Should require marketplace approval", async function () {
      const tokenId = 1;
      const price = ethers.utils.parseEther("1.0");
      
      await expect(
        marketplace.connect(seller).listItem(tokenId, price)
      ).to.be.revertedWith("Marketplace not approved");
    });

    it("Should prevent listing already listed NFT", async function () {
      const tokenId = 1;
      const price = ethers.utils.parseEther("1.0");
      
      await gameAssetNFT.connect(seller).approve(marketplace.address, tokenId);
      await marketplace.connect(seller).listItem(tokenId, price);
      
      await expect(
        marketplace.connect(seller).listItem(tokenId, price)
      ).to.be.revertedWith("Already listed");
    });
  });

  describe("Buying NFTs", function () {
    beforeEach(async function () {
      // Mint and list NFT
      await gameAssetNFT.mintAsset(seller.address, "ipfs://char1", 0, 75, 60, 50);
      
      const tokenId = 1;
      const price = ethers.utils.parseEther("1.0");
      
      await gameAssetNFT.connect(seller).approve(marketplace.address, tokenId);
      await marketplace.connect(seller).listItem(tokenId, price);
    });

    it("Should buy NFT successfully", async function () {
      const listingId = 1;
      const price = ethers.utils.parseEther("1.0");
      
      // Check initial ownership
      expect(await gameAssetNFT.ownerOf(1)).to.equal(seller.address);
      
      // Buy NFT
      const tx = await marketplace.connect(buyer).buyItem(listingId, { value: price });
      const receipt = await tx.wait();
      
      expect(receipt.status).to.equal(1);
      
      // Check ownership transfer
      expect(await gameAssetNFT.ownerOf(1)).to.equal(buyer.address);
      
      // Check listing is deactivated
      const listing = await marketplace.listings(1);
      expect(listing.active).to.be.false;
    });

    it("Should emit ItemBought event", async function () {
      const listingId = 1;
      const price = ethers.utils.parseEther("1.0");
      
      await expect(
        marketplace.connect(buyer).buyItem(listingId, { value: price })
      ).to.emit(marketplace, "ItemBought")
       .withArgs(listingId, buyer.address, 1, price);
    });

    it("Should require exact payment amount", async function () {
      const listingId = 1;
      const wrongPrice = ethers.utils.parseEther("0.5");
      
      await expect(
        marketplace.connect(buyer).buyItem(listingId, { value: wrongPrice })
      ).to.be.revertedWith("Incorrect payment amount");
    });

    it("Should require active listing", async function () {
      const listingId = 1;
      const price = ethers.utils.parseEther("1.0");
      
      // Deactivate listing
      await marketplace.connect(seller).cancelListing(1);
      
      await expect(
        marketplace.connect(buyer).buyItem(listingId, { value: price })
      ).to.be.revertedWith("Listing not active");
    });

    it("Should prevent owner from buying their own NFT", async function () {
      const listingId = 1;
      const price = ethers.utils.parseEther("1.0");
      
      await expect(
        marketplace.connect(seller).buyItem(listingId, { value: price })
      ).to.be.revertedWith("Cannot buy your own item");
    });
  });

  describe("Cancelling Listings", function () {
    beforeEach(async function () {
      // Mint and list NFT
      await gameAssetNFT.mintAsset(seller.address, "ipfs://char1", 0, 75, 60, 50);
      
      const tokenId = 1;
      const price = ethers.utils.parseEther("1.0");
      
      await gameAssetNFT.connect(seller).approve(marketplace.address, tokenId);
      await marketplace.connect(seller).listItem(tokenId, price);
    });

    it("Should cancel listing", async function () {
      const listingId = 1;
      
      await marketplace.connect(seller).cancelListing(listingId);
      
      const listing = await marketplace.listings(1);
      expect(listing.active).to.be.false;
    });

    it("Should emit ItemCancelled event", async function () {
      const listingId = 1;
      
      await expect(
        marketplace.connect(seller).cancelListing(listingId)
      ).to.emit(marketplace, "ItemCancelled")
       .withArgs(listingId, seller.address, 1);
    });

    it("Should require listing owner to cancel", async function () {
      const listingId = 1;
      
      await expect(
        marketplace.connect(buyer).cancelListing(listingId)
      ).to.be.revertedWith("Not listing owner");
    });

    it("Should require active listing to cancel", async function () {
      const listingId = 1;
      
      // Cancel once
      await marketplace.connect(seller).cancelListing(listingId);
      
      // Try to cancel again
      await expect(
        marketplace.connect(seller).cancelListing(listingId)
      ).to.be.revertedWith("Listing not active");
    });
  });

  describe("Getting Active Listings", function () {
    beforeEach(async function () {
      // Mint multiple NFTs and list them
      await gameAssetNFT.mintAsset(seller.address, "ipfs://char1", 0, 75, 60, 50);
      await gameAssetNFT.mintAsset(seller.address, "ipfs://char2", 0, 80, 65, 55);
      await gameAssetNFT.mintAsset(buyer.address, "ipfs://char3", 0, 70, 55, 45);
      
      // List first two
      await gameAssetNFT.connect(seller).approve(marketplace.address, 1);
      await gameAssetNFT.connect(seller).approve(marketplace.address, 2);
      
      await marketplace.connect(seller).listItem(1, ethers.utils.parseEther("1.0"));
      await marketplace.connect(seller).listItem(2, ethers.utils.parseEther("1.5"));
    });

    it("Should return all active listings", async function () {
      const activeListings = await marketplace.getActiveListings();
      
      expect(activeListings.length).to.equal(2);
      expect(activeListings[0].tokenId).to.equal(1);
      expect(activeListings[1].tokenId).to.equal(2);
      expect(activeListings[0].active).to.be.true;
      expect(activeListings[1].active).to.be.true;
    });

    it("Should exclude cancelled listings", async function () {
      // Cancel one listing
      await marketplace.connect(seller).cancelListing(1);
      
      const activeListings = await marketplace.getActiveListings();
      
      expect(activeListings.length).to.equal(1);
      expect(activeListings[0].tokenId).to.equal(2);
    });

    it("Should exclude sold listings", async function () {
      // Buy one listing
      await marketplace.connect(buyer).buyItem(1, { value: ethers.utils.parseEther("1.0") });
      
      const activeListings = await marketplace.getActiveListings();
      
      expect(activeListings.length).to.equal(1);
      expect(activeListings[0].tokenId).to.equal(2);
    });
  });

  describe("Edge Cases", function () {
    it("Should handle zero price listing", async function () {
      await gameAssetNFT.mintAsset(seller.address, "ipfs://char1", 0, 75, 60, 50);
      
      const tokenId = 1;
      const price = 0;
      
      await gameAssetNFT.connect(seller).approve(marketplace.address, tokenId);
      
      await marketplace.connect(seller).listItem(tokenId, price);
      
      const listing = await marketplace.listings(1);
      expect(listing.price).to.equal(0);
    });

    it("Should handle very high price", async function () {
      await gameAssetNFT.mintAsset(seller.address, "ipfs://char1", 0, 75, 60, 50);
      
      const tokenId = 1;
      const price = ethers.utils.parseEther("1000.0");
      
      await gameAssetNFT.connect(seller).approve(marketplace.address, tokenId);
      
      await marketplace.connect(seller).listItem(tokenId, price);
      
      const listing = await marketplace.listings(1);
      expect(listing.price).to.equal(price);
    });

    it("Should handle non-existent listing", async function () {
      await expect(
        marketplace.connect(buyer).buyItem(999, { value: ethers.utils.parseEther("1.0") })
      ).to.be.reverted;
    });
  });
});
