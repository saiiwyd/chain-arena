// useGameContract.js - React hook for Web3 integration
import React, { useState } from 'react';
import { ethers } from 'ethers';

// Contract addresses - can be configured via environment variables
const CONTRACTS = {
  NFT: process.env.REACT_APP_NFT_CONTRACT || "0x5FbDB2315678afecb367f032d93F642f64180aa3",
  GAME_LOGIC: process.env.REACT_APP_GAME_LOGIC_CONTRACT || "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512",
  MARKETPLACE: process.env.REACT_APP_MARKETPLACE_CONTRACT || "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0"
};

// Network configuration (for future use)
// const NETWORK_CONFIG = {
//   name: process.env.REACT_APP_NETWORK || 'localhost',
//   chainId: parseInt(process.env.REACT_APP_CHAIN_ID || '31337')
// };

// Simplified ABIs (only functions you need)
const NFT_ABI = [
  "function mintAsset(address to, string memory tokenURI, uint8 assetType, uint256 attack, uint256 defense, uint256 speed) public returns (uint256)",
  "function getAssetStats(uint256 tokenId) external view returns (tuple(uint8 assetType, uint256 attack, uint256 defense, uint256 speed, uint256 level, uint256 experience))",
  "function getOwnedAssets(address owner) external view returns (uint256[])",
  "function balanceOf(address owner) external view returns (uint256)",
  "function approve(address to, uint256 tokenId) external"
];

const GAME_LOGIC_ABI = [
  "function initiateBattle(uint256 asset1, uint256 asset2) external",
  "function resolveBattle(uint256 battleId) external",
  "function getBattle(uint256 battleId) external view returns (tuple(uint256 battleId, address player1, address player2, uint256 asset1, uint256 asset2, address winner, bool resolved, uint256 timestamp))"
];

const MARKETPLACE_ABI = [
  "function listItem(uint256 tokenId, uint256 price) external",
  "function buyItem(uint256 listingId) external payable",
  "function getActiveListings() external view returns (tuple(uint256 listingId, address seller, uint256 tokenId, uint256 price, bool active)[])"
];

export function useGameContract() {
  const [account, setAccount] = useState('');
  const [nftContract, setNftContract] = useState(null);
  const [gameContract, setGameContract] = useState(null);
  const [marketplaceContract, setMarketplaceContract] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);

  // Connect wallet with account selection
  const connectWallet = async (forceAccountSelection = false) => {
    try {
      if (!window.ethereum) {
        alert('Please install MetaMask!');
        return;
      }

      console.log('Attempting to connect wallet...');
      const newProvider = new ethers.providers.Web3Provider(window.ethereum);
      
      if (forceAccountSelection) {
        // Force MetaMask to show account selection
        console.log('Forcing account selection...');
        await window.ethereum.request({ 
          method: 'wallet_requestPermissions',
          params: [{ eth_accounts: {} }]
        });
      } else {
        // First get current accounts
        const currentAccounts = await window.ethereum.request({ method: 'eth_accounts' });
        console.log('Current accounts:', currentAccounts);
        
        if (currentAccounts.length === 0) {
          console.log('No accounts connected, requesting access...');
          await window.ethereum.request({ method: 'eth_requestAccounts' });
        } else {
          console.log('Accounts already connected, requesting to switch...');
          // Try to force account selection
          try {
            await window.ethereum.request({ 
              method: 'wallet_requestPermissions',
              params: [{ eth_accounts: {} }]
            });
          } catch (permError) {
            // If permissions already granted, use eth_requestAccounts
            await window.ethereum.request({ method: 'eth_requestAccounts' });
          }
        }
      }
      
      const newSigner = newProvider.getSigner();
      const address = await newSigner.getAddress();
      
      console.log('Connected to address:', address);
      console.log('Previous address was:', account);

      // Always update if address is different
      if (account !== address) {
        console.log('Switching to new account:', address);
        setAccount(address);
        setProvider(newProvider);
        setSigner(newSigner);

        // Initialize contracts
        const nft = new ethers.Contract(CONTRACTS.NFT, NFT_ABI, newSigner);
        const game = new ethers.Contract(CONTRACTS.GAME_LOGIC, GAME_LOGIC_ABI, newSigner);
        const marketplace = new ethers.Contract(CONTRACTS.MARKETPLACE, MARKETPLACE_ABI, newSigner);

        setNftContract(nft);
        setGameContract(game);
        setMarketplaceContract(marketplace);

        console.log('Successfully connected to:', address);
        return address;
      } else {
        console.log('Same account, already connected');
        return address;
      }
    } catch (error) {
      console.error('Connection error:', error);
      if (error.code === 4001) {
        alert('Connection cancelled by user');
      } else {
        alert('Failed to connect wallet: ' + error.message);
      }
    }
  };

  // Get all available accounts
  const getAllAccounts = async () => {
    try {
      if (!window.ethereum) return [];
      
      // Get all accounts that MetaMask knows about
      const accounts = await window.ethereum.request({ method: 'eth_accounts' });
      console.log('Available accounts:', accounts);
      return accounts;
    } catch (error) {
      console.error('Error getting accounts:', error);
      return [];
    }
  };

  // Connect to specific account
  const connectToSpecificAccount = async (targetAddress) => {
    try {
      console.log('Connecting to specific account:', targetAddress);
      
      const newProvider = new ethers.providers.Web3Provider(window.ethereum);
      const newSigner = newProvider.getSigner();
      
      setAccount(targetAddress);
      setProvider(newProvider);
      setSigner(newSigner);

      // Initialize contracts
      const nft = new ethers.Contract(CONTRACTS.NFT, NFT_ABI, newSigner);
      const game = new ethers.Contract(CONTRACTS.GAME_LOGIC, GAME_LOGIC_ABI, newSigner);
      const marketplace = new ethers.Contract(CONTRACTS.MARKETPLACE, MARKETPLACE_ABI, newSigner);

      setNftContract(nft);
      setGameContract(game);
      setMarketplaceContract(marketplace);

      console.log('Successfully connected to:', targetAddress);
      return targetAddress;
    } catch (error) {
      console.error('Error connecting to specific account:', error);
      throw error;
    }
  };

  // Force switch to different account
  const forceSwitchWallet = async () => {
    try {
      console.log('Force switching wallet...');
      
      // Get all available accounts
      const accounts = await getAllAccounts();
      
      if (accounts.length === 0) {
        alert('No accounts available. Please create an account in MetaMask first.');
        return;
      }
      
      if (accounts.length === 1) {
        alert('Only one account available. Please create another account in MetaMask to switch.');
        return;
      }
      
      // Show account selection dialog
      const accountList = accounts.map((acc, index) => `${index + 1}. ${acc}`).join('\n');
      const selection = prompt(`Choose an account to connect to:\n\n${accountList}\n\nEnter the number (1-${accounts.length}):`);
      
      if (selection === null) {
        console.log('Account selection cancelled');
        return;
      }
      
      const accountIndex = parseInt(selection) - 1;
      if (accountIndex < 0 || accountIndex >= accounts.length) {
        alert('Invalid selection. Please try again.');
        return;
      }
      
      const selectedAccount = accounts[accountIndex];
      console.log('Selected account:', selectedAccount);
      
      // Clear current state
      setAccount('');
      setNftContract(null);
      setGameContract(null);
      setMarketplaceContract(null);
      setProvider(null);
      setSigner(null);
      
      // Wait a moment for state to clear
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Connect to selected account
      await connectToSpecificAccount(selectedAccount);
      
    } catch (error) {
      console.error('Force switch error:', error);
      alert('Failed to switch wallet: ' + error.message);
    }
  };

  // Disconnect wallet - properly clean up state
  const disconnectWallet = () => {
    setAccount('');
    setNftContract(null);
    setGameContract(null);
    setMarketplaceContract(null);
    setProvider(null);
    setSigner(null);
    
    console.log('Wallet disconnected');
  };

  // Listen for account changes (wallet switching)
  const setupEventListeners = () => {
    if (window.ethereum) {
      // Remove existing listeners to prevent duplicates
      window.ethereum.removeAllListeners('accountsChanged');
      window.ethereum.removeAllListeners('chainChanged');
      
      window.ethereum.on('accountsChanged', (accounts) => {
        console.log('Accounts changed:', accounts);
        if (accounts.length === 0) {
          // User disconnected all accounts
          disconnectWallet();
        } else {
          // User switched accounts or connected
          console.log('Account switched to:', accounts[0]);
          connectWallet();
        }
      });

      window.ethereum.on('chainChanged', () => {
        // Chain changed, reload the page
        console.log('Chain changed, reloading...');
        window.location.reload();
      });
    }
  };

  // Setup event listeners on component mount
  React.useEffect(() => {
    if (window.ethereum) {
      setupEventListeners();
    }
  }, []); // Run once on mount

  // Mint new NFT
  const mintAsset = async (assetType, attack, defense, speed) => {
    try {
      if (!nftContract) throw new Error('Connect wallet first');

      const tx = await nftContract.mintAsset(
        account,
        "ipfs://QmSampleMetadata",
        assetType,
        attack,
        defense,
        speed
      );

      console.log('Minting... tx:', tx.hash);
      await tx.wait();
      console.log('Minted!');
      return tx.hash;
    } catch (error) {
      console.error('Mint error:', error);
      throw error;
    }
  };

  // Get user's assets
  const getMyAssets = async () => {
    try {
      if (!nftContract || !account) return [];

      const tokenIds = await nftContract.getOwnedAssets(account);
      const assets = [];

      for (let tokenId of tokenIds) {
        const stats = await nftContract.getAssetStats(tokenId);
        assets.push({
          id: tokenId.toString(),
          type: ['CHARACTER', 'CARD', 'LAND', 'WEAPON'][stats.assetType],
          attack: stats.attack.toString(),
          defense: stats.defense.toString(),
          speed: stats.speed.toString(),
          level: stats.level.toString(),
          experience: stats.experience.toString()
        });
      }

      return assets;
    } catch (error) {
      console.error('Error loading assets:', error);
      return [];
    }
  };

  // Start battle
  const startBattle = async (myAssetId, opponentAssetId) => {
    try {
      if (!gameContract) throw new Error('Connect wallet first');

      const tx = await gameContract.initiateBattle(myAssetId, opponentAssetId);
      console.log('Battle initiated:', tx.hash);
      await tx.wait();
      
      // Get battle ID (you'd need to parse events for this)
      return tx.hash;
    } catch (error) {
      console.error('Battle error:', error);
      throw error;
    }
  };

  // Resolve battle
  const resolveBattle = async (battleId) => {
    try {
      if (!gameContract) throw new Error('Connect wallet first');

      const tx = await gameContract.resolveBattle(battleId);
      console.log('Resolving battle:', tx.hash);
      await tx.wait();
      
      // Get battle result
      const battle = await gameContract.getBattle(battleId);
      return {
        winner: battle.winner,
        resolved: battle.resolved
      };
    } catch (error) {
      console.error('Resolve error:', error);
      throw error;
    }
  };

  // List item for sale
  const listForSale = async (tokenId, priceInEth) => {
    try {
      if (!nftContract || !marketplaceContract) throw new Error('Connect wallet first');

      // First approve marketplace
      const approveTx = await nftContract.approve(CONTRACTS.MARKETPLACE, tokenId);
      await approveTx.wait();

      // Then list
      const price = ethers.utils.parseEther(priceInEth.toString());
      const tx = await marketplaceContract.listItem(tokenId, price);
      console.log('Listing:', tx.hash);
      await tx.wait();
      return tx.hash;
    } catch (error) {
      console.error('Listing error:', error);
      throw error;
    }
  };

  // Get marketplace listings
  const getListings = async () => {
    try {
      if (!marketplaceContract) return [];

      const listings = await marketplaceContract.getActiveListings();
      return listings.map(l => ({
        listingId: l.listingId.toString(),
        seller: l.seller,
        tokenId: l.tokenId.toString(),
        price: ethers.utils.formatEther(l.price),
        active: l.active
      }));
    } catch (error) {
      console.error('Error loading listings:', error);
      return [];
    }
  };

  return {
    account,
    connected: !!account,
    connectWallet,
    forceSwitchWallet,
    getAllAccounts,
    connectToSpecificAccount,
    disconnectWallet,
    mintAsset,
    getMyAssets,
    startBattle,
    resolveBattle,
    listForSale,
    getListings
  };
}