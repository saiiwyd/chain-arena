// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC721/IERC721.sol";

contract GameAchievements is Ownable {
    
    IERC721 public nftContract;
    
    // Achievement structure
    struct Achievement {
        uint256 id;
        string name;
        string description;
        string imageURI;
        uint256 requirement;
        bool isActive;
        mapping(address => bool) unlocked;
    }
    
    // Player statistics
    struct PlayerStats {
        uint256 battlesWon;
        uint256 battlesLost;
        uint256 nftsMinted;
        uint256 nftsTraded;
        uint256 totalExperience;
        uint256 stakingTime;
        uint256 lastActivity;
    }
    
    // Achievement data
    mapping(uint256 => Achievement) public achievements;
    mapping(address => PlayerStats) public playerStats;
    mapping(address => uint256[]) public playerAchievements;
    
    uint256 public achievementCount;
    
    // Events
    event AchievementUnlocked(address indexed player, uint256 indexed achievementId, string name);
    event PlayerStatsUpdated(address indexed player, string statType, uint256 newValue);
    event AchievementCreated(uint256 indexed achievementId, string name);
    
    constructor(address _nftContract) {
        nftContract = IERC721(_nftContract);
        _createDefaultAchievements();
    }
    
    /**
     * @dev Create default achievements
     */
    function _createDefaultAchievements() internal {
        _createAchievement(
            "First Blood",
            "Win your first battle",
            "ipfs://QmFirstBlood",
            1, // 1 battle won
            true
        );
        
        _createAchievement(
            "Battle Master",
            "Win 10 battles",
            "ipfs://QmBattleMaster",
            10, // 10 battles won
            true
        );
        
        _createAchievement(
            "NFT Collector",
            "Mint 5 NFTs",
            "ipfs://QmNFTCollector",
            5, // 5 NFTs minted
            true
        );
        
        _createAchievement(
            "Trader",
            "Complete 3 trades",
            "ipfs://QmTrader",
            3, // 3 trades completed
            true
        );
        
        _createAchievement(
            "Staking Legend",
            "Stake for 30 days",
            "ipfs://QmStakingLegend",
            2592000, // 30 days in seconds
            true
        );
        
        _createAchievement(
            "Experience Hunter",
            "Gain 1000 total experience",
            "ipfs://QmExpHunter",
            1000, // 1000 total experience
            true
        );
    }
    
    /**
     * @dev Create a new achievement
     */
    function createAchievement(
        string memory name,
        string memory description,
        string memory imageURI,
        uint256 requirement,
        bool isActive
    ) external onlyOwner {
        _createAchievement(name, description, imageURI, requirement, isActive);
    }
    
    function _createAchievement(
        string memory name,
        string memory description,
        string memory imageURI,
        uint256 requirement,
        bool isActive
    ) internal {
        achievementCount++;
        Achievement storage achievement = achievements[achievementCount];
        
        achievement.id = achievementCount;
        achievement.name = name;
        achievement.description = description;
        achievement.imageURI = imageURI;
        achievement.requirement = requirement;
        achievement.isActive = isActive;
        
        emit AchievementCreated(achievementCount, name);
    }
    
    /**
     * @dev Update player statistics
     */
    function updatePlayerStats(
        address player,
        string memory statType,
        uint256 value
    ) external {
        // In a real implementation, this would be called by the game contracts
        // For now, we'll allow any caller for demonstration
        
        PlayerStats storage stats = playerStats[player];
        
        if (keccak256(bytes(statType)) == keccak256(bytes("battlesWon"))) {
            stats.battlesWon += value;
        } else if (keccak256(bytes(statType)) == keccak256(bytes("battlesLost"))) {
            stats.battlesLost += value;
        } else if (keccak256(bytes(statType)) == keccak256(bytes("nftsMinted"))) {
            stats.nftsMinted += value;
        } else if (keccak256(bytes(statType)) == keccak256(bytes("nftsTraded"))) {
            stats.nftsTraded += value;
        } else if (keccak256(bytes(statType)) == keccak256(bytes("totalExperience"))) {
            stats.totalExperience += value;
        } else if (keccak256(bytes(statType)) == keccak256(bytes("stakingTime"))) {
            stats.stakingTime += value;
        }
        
        stats.lastActivity = block.timestamp;
        
        emit PlayerStatsUpdated(player, statType, value);
        
        // Check for new achievements
        _checkAchievements(player);
    }
    
    /**
     * @dev Check if player has unlocked new achievements
     */
    function _checkAchievements(address player) internal {
        PlayerStats memory stats = playerStats[player];
        
        for (uint256 i = 1; i <= achievementCount; i++) {
            Achievement storage achievement = achievements[i];
            
            if (!achievement.isActive || achievement.unlocked[player]) {
                continue;
            }
            
            bool unlocked = false;
            
            if (keccak256(bytes(achievement.name)) == keccak256(bytes("First Blood"))) {
                unlocked = stats.battlesWon >= achievement.requirement;
            } else if (keccak256(bytes(achievement.name)) == keccak256(bytes("Battle Master"))) {
                unlocked = stats.battlesWon >= achievement.requirement;
            } else if (keccak256(bytes(achievement.name)) == keccak256(bytes("NFT Collector"))) {
                unlocked = stats.nftsMinted >= achievement.requirement;
            } else if (keccak256(bytes(achievement.name)) == keccak256(bytes("Trader"))) {
                unlocked = stats.nftsTraded >= achievement.requirement;
            } else if (keccak256(bytes(achievement.name)) == keccak256(bytes("Staking Legend"))) {
                unlocked = stats.stakingTime >= achievement.requirement;
            } else if (keccak256(bytes(achievement.name)) == keccak256(bytes("Experience Hunter"))) {
                unlocked = stats.totalExperience >= achievement.requirement;
            }
            
            if (unlocked) {
                achievement.unlocked[player] = true;
                playerAchievements[player].push(i);
                emit AchievementUnlocked(player, i, achievement.name);
            }
        }
    }
    
    /**
     * @dev Check achievements manually
     */
    function checkAchievements(address player) external {
        _checkAchievements(player);
    }
    
    /**
     * @dev Get player's achievements
     */
    function getPlayerAchievements(address player) external view returns (uint256[] memory) {
        return playerAchievements[player];
    }
    
    /**
     * @dev Get achievement details
     */
    function getAchievement(uint256 achievementId) external view returns (
        uint256 id,
        string memory name,
        string memory description,
        string memory imageURI,
        uint256 requirement,
        bool isActive
    ) {
        Achievement storage achievement = achievements[achievementId];
        return (
            achievement.id,
            achievement.name,
            achievement.description,
            achievement.imageURI,
            achievement.requirement,
            achievement.isActive
        );
    }
    
    /**
     * @dev Check if player has specific achievement
     */
    function hasAchievement(address player, uint256 achievementId) external view returns (bool) {
        return achievements[achievementId].unlocked[player];
    }
    
    /**
     * @dev Get player statistics
     */
    function getPlayerStats(address player) external view returns (PlayerStats memory) {
        return playerStats[player];
    }
    
    /**
     * @dev Get total achievement count
     */
    function getAchievementCount() external view returns (uint256) {
        return achievementCount;
    }
}
