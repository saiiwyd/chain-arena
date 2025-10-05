// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC721/IERC721.sol";

contract GameStaking is Ownable, ReentrancyGuard {
    
    IERC721 public nftContract;
    
    // Staking structure
    struct StakeInfo {
        uint256 tokenId;
        address owner;
        uint256 stakedAt;
        uint256 lastClaimed;
        uint256 totalStakedTime;
        bool isActive;
    }
    
    // Staking pools
    struct StakingPool {
        uint256 rewardRate; // Rewards per second per NFT
        uint256 totalStaked;
        uint256 totalRewards;
        bool active;
    }
    
    // Staking data
    mapping(uint256 => StakeInfo) public stakes;
    mapping(address => uint256[]) public userStakes;
    mapping(uint256 => StakingPool) public pools;
    
    uint256 public currentPoolId;
    uint256 public totalStakedNFTs;
    
    // Rewards token (in this case, we'll use a simple points system)
    mapping(address => uint256) public rewardPoints;
    
    // Events
    event NFTStaked(uint256 indexed tokenId, address indexed owner, uint256 poolId);
    event NFTUnstaked(uint256 indexed tokenId, address indexed owner, uint256 rewards);
    event RewardsClaimed(address indexed owner, uint256 amount);
    event PoolCreated(uint256 indexed poolId, uint256 rewardRate);
    event PoolUpdated(uint256 indexed poolId, uint256 newRewardRate);
    
    constructor(address _nftContract) {
        nftContract = IERC721(_nftContract);
        
        // Create initial staking pool
        _createPool(1000000000000000000); // 1 token per second (in wei)
    }
    
    /**
     * @dev Create a new staking pool
     */
    function createPool(uint256 _rewardRate) external onlyOwner {
        _createPool(_rewardRate);
    }
    
    function _createPool(uint256 _rewardRate) internal {
        currentPoolId++;
        pools[currentPoolId] = StakingPool({
            rewardRate: _rewardRate,
            totalStaked: 0,
            totalRewards: 0,
            active: true
        });
        
        emit PoolCreated(currentPoolId, _rewardRate);
    }
    
    /**
     * @dev Stake an NFT
     */
    function stakeNFT(uint256 tokenId, uint256 poolId) external nonReentrant {
        require(nftContract.ownerOf(tokenId) == msg.sender, "Not NFT owner");
        require(pools[poolId].active, "Pool not active");
        require(!stakes[tokenId].isActive, "NFT already staked");
        
        // Transfer NFT to this contract
        nftContract.transferFrom(msg.sender, address(this), tokenId);
        
        // Create stake record
        stakes[tokenId] = StakeInfo({
            tokenId: tokenId,
            owner: msg.sender,
            stakedAt: block.timestamp,
            lastClaimed: block.timestamp,
            totalStakedTime: 0,
            isActive: true
        });
        
        userStakes[msg.sender].push(tokenId);
        pools[poolId].totalStaked++;
        totalStakedNFTs++;
        
        emit NFTStaked(tokenId, msg.sender, poolId);
    }
    
    /**
     * @dev Unstake an NFT and claim rewards
     */
    function unstakeNFT(uint256 tokenId) external nonReentrant {
        StakeInfo storage stake = stakes[tokenId];
        require(stake.owner == msg.sender, "Not stake owner");
        require(stake.isActive, "NFT not staked");
        
        // Calculate rewards
        uint256 rewards = calculateRewards(tokenId);
        
        // Update stake info
        stake.isActive = false;
        stake.totalStakedTime += block.timestamp - stake.stakedAt;
        
        // Transfer NFT back to owner
        nftContract.transferFrom(address(this), msg.sender, tokenId);
        
        // Add rewards to user's balance
        rewardPoints[msg.sender] += rewards;
        
        // Update pool stats
        for (uint256 i = 1; i <= currentPoolId; i++) {
            if (pools[i].totalStaked > 0) {
                pools[i].totalStaked--;
                break;
            }
        }
        totalStakedNFTs--;
        
        emit NFTUnstaked(tokenId, msg.sender, rewards);
    }
    
    /**
     * @dev Claim accumulated rewards without unstaking
     */
    function claimRewards(uint256 tokenId) external nonReentrant {
        StakeInfo storage stake = stakes[tokenId];
        require(stake.owner == msg.sender, "Not stake owner");
        require(stake.isActive, "NFT not staked");
        
        uint256 rewards = calculateRewards(tokenId);
        require(rewards > 0, "No rewards to claim");
        
        stake.lastClaimed = block.timestamp;
        rewardPoints[msg.sender] += rewards;
        
        emit RewardsClaimed(msg.sender, rewards);
    }
    
    /**
     * @dev Calculate pending rewards for a staked NFT
     */
    function calculateRewards(uint256 tokenId) public view returns (uint256) {
        StakeInfo memory stake = stakes[tokenId];
        if (!stake.isActive) return 0;
        
        uint256 stakingDuration = block.timestamp - stake.lastClaimed;
        uint256 rewards = stakingDuration * pools[1].rewardRate; // Using pool 1 for simplicity
        
        return rewards;
    }
    
    /**
     * @dev Get user's staked NFTs
     */
    function getUserStakes(address user) external view returns (uint256[] memory) {
        return userStakes[user];
    }
    
    /**
     * @dev Get stake details
     */
    function getStakeInfo(uint256 tokenId) external view returns (StakeInfo memory) {
        return stakes[tokenId];
    }
    
    /**
     * @dev Get pool information
     */
    function getPoolInfo(uint256 poolId) external view returns (StakingPool memory) {
        return pools[poolId];
    }
    
    /**
     * @dev Update pool reward rate
     */
    function updatePoolRewardRate(uint256 poolId, uint256 newRate) external onlyOwner {
        require(pools[poolId].active, "Pool not active");
        pools[poolId].rewardRate = newRate;
        
        emit PoolUpdated(poolId, newRate);
    }
    
    /**
     * @dev Emergency function to pause staking
     */
    function pausePool(uint256 poolId) external onlyOwner {
        pools[poolId].active = false;
    }
    
    /**
     * @dev Emergency function to resume staking
     */
    function resumePool(uint256 poolId) external onlyOwner {
        pools[poolId].active = true;
    }
}
