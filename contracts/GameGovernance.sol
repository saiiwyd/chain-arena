// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

contract GameGovernance is Ownable, ReentrancyGuard {
    
    // Proposal structure
    struct Proposal {
        uint256 id;
        string title;
        string description;
        uint256 votesFor;
        uint256 votesAgainst;
        uint256 startTime;
        uint256 endTime;
        bool executed;
        address proposer;
        mapping(address => bool) hasVoted;
    }
    
    // Game parameters that can be voted on
    struct GameParameters {
        uint256 battleRewardExp;
        uint256 levelUpExpRequired;
        uint256 marketplaceFee;
        uint256 maxAssetsPerPlayer;
        bool newPlayerMintingEnabled;
    }
    
    // Current game parameters
    GameParameters public currentParameters;
    
    // Proposals
    mapping(uint256 => Proposal) public proposals;
    uint256 public proposalCount;
    
    // Voting power (based on NFT ownership)
    mapping(address => uint256) public votingPower;
    
    // Events
    event ProposalCreated(uint256 indexed proposalId, address indexed proposer, string title);
    event VoteCast(uint256 indexed proposalId, address indexed voter, bool support, uint256 votes);
    event ProposalExecuted(uint256 indexed proposalId);
    event ParametersUpdated(uint256 battleRewardExp, uint256 levelUpExpRequired, uint256 marketplaceFee);
    
    // Minimum voting power required to create proposal
    uint256 public constant MIN_PROPOSAL_POWER = 100;
    uint256 public constant VOTING_DURATION = 7 days;
    uint256 public constant EXECUTION_DELAY = 1 days;
    
    constructor() {
        // Initialize default parameters
        currentParameters = GameParameters({
            battleRewardExp: 50,
            levelUpExpRequired: 100,
            marketplaceFee: 25, // 2.5%
            maxAssetsPerPlayer: 10,
            newPlayerMintingEnabled: true
        });
    }
    
    /**
     * @dev Update voting power based on NFT holdings
     */
    function updateVotingPower(address player, uint256 nftCount) external onlyOwner {
        votingPower[player] = nftCount * 10; // 10 voting power per NFT
    }
    
    /**
     * @dev Create a new governance proposal
     */
    function createProposal(
        string memory title,
        string memory description,
        uint256 battleRewardExp,
        uint256 levelUpExpRequired,
        uint256 marketplaceFee,
        uint256 maxAssetsPerPlayer,
        bool newPlayerMintingEnabled
    ) external {
        require(votingPower[msg.sender] >= MIN_PROPOSAL_POWER, "Insufficient voting power");
        
        proposalCount++;
        Proposal storage proposal = proposals[proposalCount];
        
        proposal.id = proposalCount;
        proposal.title = title;
        proposal.description = description;
        proposal.startTime = block.timestamp;
        proposal.endTime = block.timestamp + VOTING_DURATION;
        proposal.proposer = msg.sender;
        
        // Store proposed parameters in the proposal
        // Note: In a real implementation, you'd store these in a separate mapping
        
        emit ProposalCreated(proposalCount, msg.sender, title);
    }
    
    /**
     * @dev Vote on a proposal
     */
    function vote(uint256 proposalId, bool support) external {
        Proposal storage proposal = proposals[proposalId];
        require(proposal.id != 0, "Proposal does not exist");
        require(block.timestamp >= proposal.startTime, "Voting not started");
        require(block.timestamp <= proposal.endTime, "Voting ended");
        require(!proposal.hasVoted[msg.sender], "Already voted");
        require(votingPower[msg.sender] > 0, "No voting power");
        
        proposal.hasVoted[msg.sender] = true;
        
        if (support) {
            proposal.votesFor += votingPower[msg.sender];
        } else {
            proposal.votesAgainst += votingPower[msg.sender];
        }
        
        emit VoteCast(proposalId, msg.sender, support, votingPower[msg.sender]);
    }
    
    /**
     * @dev Execute a proposal if it passed
     */
    function executeProposal(uint256 proposalId) external onlyOwner {
        Proposal storage proposal = proposals[proposalId];
        require(proposal.id != 0, "Proposal does not exist");
        require(block.timestamp > proposal.endTime, "Voting not ended");
        require(block.timestamp > proposal.endTime + EXECUTION_DELAY, "Execution delay not passed");
        require(!proposal.executed, "Already executed");
        require(proposal.votesFor > proposal.votesAgainst, "Proposal did not pass");
        
        proposal.executed = true;
        
        // Update game parameters (simplified for demo)
        // In real implementation, you'd read the proposed parameters and update accordingly
        currentParameters.battleRewardExp = 75; // Example update
        currentParameters.marketplaceFee = 30; // Example update
        
        emit ProposalExecuted(proposalId);
        emit ParametersUpdated(
            currentParameters.battleRewardExp,
            currentParameters.levelUpExpRequired,
            currentParameters.marketplaceFee
        );
    }
    
    /**
     * @dev Get proposal details
     */
    function getProposal(uint256 proposalId) external view returns (
        uint256 id,
        string memory title,
        string memory description,
        uint256 votesFor,
        uint256 votesAgainst,
        uint256 startTime,
        uint256 endTime,
        bool executed,
        address proposer
    ) {
        Proposal storage proposal = proposals[proposalId];
        return (
            proposal.id,
            proposal.title,
            proposal.description,
            proposal.votesFor,
            proposal.votesAgainst,
            proposal.startTime,
            proposal.endTime,
            proposal.executed,
            proposal.proposer
        );
    }
    
    /**
     * @dev Check if address has voted on proposal
     */
    function hasVoted(uint256 proposalId, address voter) external view returns (bool) {
        return proposals[proposalId].hasVoted[voter];
    }
}
