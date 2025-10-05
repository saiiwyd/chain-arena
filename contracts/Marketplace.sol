// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

contract Marketplace is ReentrancyGuard {
    IERC721 public nftContract;

    struct Listing {
        uint256 listingId;
        address seller;
        uint256 tokenId;
        uint256 price;
        bool active;
    }

    struct Offer {
        uint256 offerId;
        uint256 tokenId;
        address buyer;
        uint256 price;
        bool active;
    }

    struct Trade {
        uint256 tradeId;
        address party1;
        address party2;
        uint256 token1;
        uint256 token2;
        bool party1Confirmed;
        bool party2Confirmed;
        bool completed;
    }

    mapping(uint256 => Listing) public listings;
    mapping(uint256 => Offer[]) public offers;
    mapping(uint256 => Trade) public trades;

    uint256 public listingCounter;
    uint256 public offerCounter;
    uint256 public tradeCounter;

    uint256 public platformFee = 25; // 2.5% fee
    address public feeRecipient;

    event ItemListed(uint256 indexed listingId, address indexed seller, uint256 indexed tokenId, uint256 price);
    event ItemSold(uint256 indexed listingId, address indexed buyer, uint256 price);
    event ListingCancelled(uint256 indexed listingId);
    event OfferMade(uint256 indexed offerId, uint256 indexed tokenId, address indexed buyer, uint256 price);
    event OfferAccepted(uint256 indexed offerId, uint256 indexed tokenId);
    event TradeProposed(uint256 indexed tradeId, address indexed party1, address indexed party2, uint256 token1, uint256 token2);
    event TradeConfirmed(uint256 indexed tradeId, address indexed party);
    event TradeCompleted(uint256 indexed tradeId);

    constructor(address _nftContract, address _feeRecipient) {
        nftContract = IERC721(_nftContract);
        feeRecipient = _feeRecipient;
    }

    function listItem(uint256 tokenId, uint256 price) external {
        require(nftContract.ownerOf(tokenId) == msg.sender, "Not token owner");
        require(price > 0, "Price must be greater than 0");
        require(
            nftContract.getApproved(tokenId) == address(this) || 
            nftContract.isApprovedForAll(msg.sender, address(this)),
            "Marketplace not approved"
        );

        listingCounter++;
        listings[listingCounter] = Listing({
            listingId: listingCounter,
            seller: msg.sender,
            tokenId: tokenId,
            price: price,
            active: true
        });

        emit ItemListed(listingCounter, msg.sender, tokenId, price);
    }

    function buyItem(uint256 listingId) external payable nonReentrant {
        Listing storage listing = listings[listingId];
        require(listing.active, "Listing not active");
        require(msg.value >= listing.price, "Insufficient payment");
        require(nftContract.ownerOf(listing.tokenId) == listing.seller, "Seller no longer owns token");

        listing.active = false;

        uint256 fee = (listing.price * platformFee) / 1000;
        uint256 sellerAmount = listing.price - fee;

        nftContract.safeTransferFrom(listing.seller, msg.sender, listing.tokenId);

        (bool successSeller, ) = listing.seller.call{value: sellerAmount}("");
        require(successSeller, "Transfer to seller failed");

        (bool successFee, ) = feeRecipient.call{value: fee}("");
        require(successFee, "Fee transfer failed");

        if (msg.value > listing.price) {
            (bool successRefund, ) = msg.sender.call{value: msg.value - listing.price}("");
            require(successRefund, "Refund failed");
        }

        emit ItemSold(listingId, msg.sender, listing.price);
    }

    function cancelListing(uint256 listingId) external {
        Listing storage listing = listings[listingId];
        require(listing.seller == msg.sender, "Not listing owner");
        require(listing.active, "Listing not active");

        listing.active = false;
        emit ListingCancelled(listingId);
    }

    function makeOffer(uint256 tokenId) external payable {
        require(msg.value > 0, "Offer must be greater than 0");
        require(nftContract.ownerOf(tokenId) != msg.sender, "Cannot offer on own token");

        offerCounter++;
        offers[tokenId].push(Offer({
            offerId: offerCounter,
            tokenId: tokenId,
            buyer: msg.sender,
            price: msg.value,
            active: true
        }));

        emit OfferMade(offerCounter, tokenId, msg.sender, msg.value);
    }

    function acceptOffer(uint256 tokenId, uint256 offerIndex) external nonReentrant {
        require(nftContract.ownerOf(tokenId) == msg.sender, "Not token owner");
        require(offerIndex < offers[tokenId].length, "Invalid offer index");

        Offer storage offer = offers[tokenId][offerIndex];
        require(offer.active, "Offer not active");
        require(
            nftContract.getApproved(tokenId) == address(this) || 
            nftContract.isApprovedForAll(msg.sender, address(this)),
            "Marketplace not approved"
        );

        offer.active = false;

        uint256 fee = (offer.price * platformFee) / 1000;
        uint256 sellerAmount = offer.price - fee;

        nftContract.safeTransferFrom(msg.sender, offer.buyer, tokenId);

        (bool successSeller, ) = msg.sender.call{value: sellerAmount}("");
        require(successSeller, "Transfer to seller failed");

        (bool successFee, ) = feeRecipient.call{value: fee}("");
        require(successFee, "Fee transfer failed");

        emit OfferAccepted(offer.offerId, tokenId);
    }

    function proposeTrade(address party2, uint256 token1, uint256 token2) external {
        require(nftContract.ownerOf(token1) == msg.sender, "Not owner of token1");
        require(nftContract.ownerOf(token2) == party2, "Party2 not owner of token2");
        require(
            nftContract.getApproved(token1) == address(this) || 
            nftContract.isApprovedForAll(msg.sender, address(this)),
            "Token1 not approved"
        );

        tradeCounter++;
        trades[tradeCounter] = Trade({
            tradeId: tradeCounter,
            party1: msg.sender,
            party2: party2,
            token1: token1,
            token2: token2,
            party1Confirmed: true,
            party2Confirmed: false,
            completed: false
        });

        emit TradeProposed(tradeCounter, msg.sender, party2, token1, token2);
    }

    function confirmTrade(uint256 tradeId) external nonReentrant {
        Trade storage trade = trades[tradeId];
        require(!trade.completed, "Trade already completed");
        require(msg.sender == trade.party2, "Not party2");
        require(nftContract.ownerOf(trade.token1) == trade.party1, "Party1 no longer owns token1");
        require(nftContract.ownerOf(trade.token2) == trade.party2, "You no longer own token2");
        require(
            nftContract.getApproved(trade.token2) == address(this) || 
            nftContract.isApprovedForAll(msg.sender, address(this)),
            "Token2 not approved"
        );

        trade.party2Confirmed = true;
        trade.completed = true;

        nftContract.safeTransferFrom(trade.party1, trade.party2, trade.token1);
        nftContract.safeTransferFrom(trade.party2, trade.party1, trade.token2);

        emit TradeConfirmed(tradeId, msg.sender);
        emit TradeCompleted(tradeId);
    }

    function getActiveListings() external view returns (Listing[] memory) {
        uint256 activeCount = 0;
        
        for (uint256 i = 1; i <= listingCounter; i++) {
            if (listings[i].active) {
                activeCount++;
            }
        }

        Listing[] memory activeListings = new Listing[](activeCount);
        uint256 index = 0;

        for (uint256 i = 1; i <= listingCounter; i++) {
            if (listings[i].active) {
                activeListings[index] = listings[i];
                index++;
            }
        }

        return activeListings;
    }

    function getOffers(uint256 tokenId) external view returns (Offer[] memory) {
        return offers[tokenId];
    }

    function withdrawOffer(uint256 tokenId, uint256 offerIndex) external nonReentrant {
        require(offerIndex < offers[tokenId].length, "Invalid offer index");
        
        Offer storage offer = offers[tokenId][offerIndex];
        require(offer.buyer == msg.sender, "Not offer owner");
        require(offer.active, "Offer not active");

        offer.active = false;

        (bool success, ) = msg.sender.call{value: offer.price}("");
        require(success, "Withdrawal failed");
    }
}