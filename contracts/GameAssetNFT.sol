// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract GameAssetNFT is ERC721, ERC721URIStorage, Ownable {
    uint256 private _tokenIds;

    // Asset types
    enum AssetType { CHARACTER, CARD, LAND, WEAPON }

    // Asset stats
    struct AssetStats {
        AssetType assetType;
        uint256 attack;
        uint256 defense;
        uint256 speed;
        uint256 level;
        uint256 experience;
    }

    // Mapping from token ID to asset stats
    mapping(uint256 => AssetStats) public assetStats;

    // Events
    event AssetMinted(address indexed owner, uint256 indexed tokenId, AssetType assetType);
    event AssetUpgraded(uint256 indexed tokenId, uint256 newLevel);
    event ExperienceGained(uint256 indexed tokenId, uint256 expGained);

    constructor() ERC721("GameAsset", "GASSET") Ownable() {}

    /**
     * @dev Mint a new game asset NFT
     */
    function mintAsset(
        address to,
        string memory tokenURI,
        AssetType assetType,
        uint256 attack,
        uint256 defense,
        uint256 speed
    ) public returns (uint256) {
        _tokenIds++;
        uint256 newTokenId = _tokenIds;

        _safeMint(to, newTokenId);
        _setTokenURI(newTokenId, tokenURI);

        // Set initial stats
        assetStats[newTokenId] = AssetStats({
            assetType: assetType,
            attack: attack,
            defense: defense,
            speed: speed,
            level: 1,
            experience: 0
        });

        emit AssetMinted(to, newTokenId, assetType);
        return newTokenId;
    }

    /**
     * @dev Add experience to an asset
     */
    function addExperience(uint256 tokenId, uint256 exp) external {
        require(ownerOf(tokenId) != address(0), "Asset does not exist");
        
        AssetStats storage stats = assetStats[tokenId];
        stats.experience += exp;

        emit ExperienceGained(tokenId, exp);

        // Auto level up every 100 exp
        if (stats.experience >= stats.level * 100) {
            _levelUp(tokenId);
        }
    }

    /**
     * @dev Level up an asset
     */
    function _levelUp(uint256 tokenId) internal {
        AssetStats storage stats = assetStats[tokenId];
        stats.level += 1;
        stats.attack += 5;
        stats.defense += 5;
        stats.speed += 2;

        emit AssetUpgraded(tokenId, stats.level);
    }

    /**
     * @dev Get asset stats
     */
    function getAssetStats(uint256 tokenId) external view returns (AssetStats memory) {
        require(ownerOf(tokenId) != address(0), "Asset does not exist");
        return assetStats[tokenId];
    }

    /**
     * @dev Get all assets owned by an address
     */
    function getOwnedAssets(address owner) external view returns (uint256[] memory) {
        uint256 balance = balanceOf(owner);
        uint256[] memory ownedTokens = new uint256[](balance);
        uint256 currentIndex = 0;

        for (uint256 i = 1; i <= _tokenIds; i++) {
            if (_ownerOf(i) == owner) {
                ownedTokens[currentIndex] = i;
                currentIndex++;
            }
        }

        return ownedTokens;
    }

    // Override required functions
    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }

    function _burn(uint256 tokenId)
        internal
        override(ERC721, ERC721URIStorage)
    {
        super._burn(tokenId);
    }
}