// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./GameAssetNFT.sol";

contract GameLogic {
    GameAssetNFT public nftContract;

    // Battle state
    struct Battle {
        uint256 battleId;
        address player1;
        address player2;
        uint256 asset1;
        uint256 asset2;
        address winner;
        bool resolved;
        uint256 timestamp;
    }

    // Move state
    struct Move {
        uint256 moveId;
        address player;
        uint256 assetId;
        uint256 fromX;
        uint256 fromY;
        uint256 toX;
        uint256 toY;
        uint256 timestamp;
    }

    // Player positions (for simple grid-based movement)
    mapping(uint256 => Position) public assetPositions;
    
    struct Position {
        uint256 x;
        uint256 y;
        bool exists;
    }

    // Battles
    mapping(uint256 => Battle) public battles;
    uint256 public battleCounter;

    // Moves
    mapping(uint256 => Move) public moves;
    uint256 public moveCounter;

    // Events
    event MoveExecuted(uint256 indexed moveId, address indexed player, uint256 assetId, uint256 toX, uint256 toY);
    event BattleInitiated(uint256 indexed battleId, address indexed player1, address indexed player2, uint256 asset1, uint256 asset2);
    event BattleResolved(uint256 indexed battleId, address indexed winner, uint256 expGained);
    event AssetSpawned(uint256 indexed assetId, uint256 x, uint256 y);

    constructor(address _nftContract) {
        nftContract = GameAssetNFT(_nftContract);
    }

    /**
     * @dev Spawn an asset at a position
     */
    function spawnAsset(uint256 assetId, uint256 x, uint256 y) external {
        require(nftContract.ownerOf(assetId) == msg.sender, "Not asset owner");
        require(!assetPositions[assetId].exists, "Asset already spawned");

        assetPositions[assetId] = Position({
            x: x,
            y: y,
            exists: true
        });

        emit AssetSpawned(assetId, x, y);
    }

    /**
     * @dev Execute a move on-chain
     */
    function executeMove(uint256 assetId, uint256 toX, uint256 toY) external {
        require(nftContract.ownerOf(assetId) == msg.sender, "Not asset owner");
        require(assetPositions[assetId].exists, "Asset not spawned");

        Position storage pos = assetPositions[assetId];
        
        // Simple movement validation (within 1 tile)
        require(
            (abs(int256(toX) - int256(pos.x)) <= 1 && abs(int256(toY) - int256(pos.y)) <= 1),
            "Move too far"
        );

        moveCounter++;
        moves[moveCounter] = Move({
            moveId: moveCounter,
            player: msg.sender,
            assetId: assetId,
            fromX: pos.x,
            fromY: pos.y,
            toX: toX,
            toY: toY,
            timestamp: block.timestamp
        });

        // Update position
        pos.x = toX;
        pos.y = toY;

        emit MoveExecuted(moveCounter, msg.sender, assetId, toX, toY);
    }

    /**
     * @dev Initiate a battle between two assets
     */
    function initiateBattle(uint256 asset1, uint256 asset2) external {
        require(nftContract.ownerOf(asset1) == msg.sender, "Not owner of asset1");
        require(nftContract.ownerOf(asset2) != msg.sender, "Cannot battle own asset");

        address player1 = msg.sender;
        address player2 = nftContract.ownerOf(asset2);

        battleCounter++;
        battles[battleCounter] = Battle({
            battleId: battleCounter,
            player1: player1,
            player2: player2,
            asset1: asset1,
            asset2: asset2,
            winner: address(0),
            resolved: false,
            timestamp: block.timestamp
        });

        emit BattleInitiated(battleCounter, player1, player2, asset1, asset2);
    }

    /**
     * @dev Resolve a battle using RNG-like mechanism
     * In production, you'd want Chainlink VRF for true randomness
     */
    function resolveBattle(uint256 battleId) external {
        Battle storage battle = battles[battleId];
        require(!battle.resolved, "Battle already resolved");
        require(
            msg.sender == battle.player1 || msg.sender == battle.player2,
            "Not a participant"
        );

        GameAssetNFT.AssetStats memory stats1 = nftContract.getAssetStats(battle.asset1);
        GameAssetNFT.AssetStats memory stats2 = nftContract.getAssetStats(battle.asset2);

        // Calculate combat scores
        uint256 score1 = _calculateCombatScore(stats1, battleId, 1);
        uint256 score2 = _calculateCombatScore(stats2, battleId, 2);

        // Determine winner
        address winner;
        uint256 winningAsset;
        
        if (score1 > score2) {
            winner = battle.player1;
            winningAsset = battle.asset1;
        } else {
            winner = battle.player2;
            winningAsset = battle.asset2;
        }

        battle.winner = winner;
        battle.resolved = true;

        // Award experience
        uint256 expGained = 50;
        nftContract.addExperience(winningAsset, expGained);

        emit BattleResolved(battleId, winner, expGained);
    }

    /**
     * @dev Calculate combat score with pseudo-randomness
     * NOTE: This is not truly random and is for demonstration only
     * Use Chainlink VRF in production
     */
    function _calculateCombatScore(
        GameAssetNFT.AssetStats memory stats,
        uint256 salt1,
        uint256 salt2
    ) internal view returns (uint256) {
        uint256 baseScore = stats.attack * 2 + stats.defense + stats.speed;
        
        // Pseudo-random multiplier (NOT SECURE - use Chainlink VRF in production)
        uint256 randomFactor = uint256(
            keccak256(abi.encodePacked(block.timestamp, block.prevrandao, salt1, salt2))
        ) % 50; // 0-49 bonus
        
        return baseScore + randomFactor;
    }

    /**
     * @dev Get battle details
     */
    function getBattle(uint256 battleId) external view returns (Battle memory) {
        return battles[battleId];
    }

    /**
     * @dev Get move history for an asset
     */
    function getAssetMoves(uint256 assetId, uint256 limit) external view returns (Move[] memory) {
        uint256 count = 0;
        
        // Count moves for this asset
        for (uint256 i = 1; i <= moveCounter && count < limit; i++) {
            if (moves[i].assetId == assetId) {
                count++;
            }
        }

        Move[] memory assetMoves = new Move[](count);
        uint256 index = 0;

        for (uint256 i = moveCounter; i >= 1 && index < count; i--) {
            if (moves[i].assetId == assetId) {
                assetMoves[index] = moves[i];
                index++;
            }
        }

        return assetMoves;
    }

    // Helper function for absolute value
    function abs(int256 x) private pure returns (uint256) {
        return x >= 0 ? uint256(x) : uint256(-x);
    }
}