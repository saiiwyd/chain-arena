# ChainQuest - On-Chain Gaming & NFT Marketplace

**A blockchain-based game where players can mint unique character NFTs, engage in battles, and trade assets on-chain.**

## 🎮 Game Overview

ChainQuest is a fully on-chain gaming experience that combines NFT character collection, strategic battles, and a decentralized marketplace. Players can mint unique character NFTs with distinct stats, battle against opponents, and trade their assets with other players.

### 🚀 Live Demo
**Frontend**: [Deploy to Vercel for live demo](https://vercel.com)  
**Network**: Sepolia Testnet  
**Contracts**: Deployed on Ethereum Sepolia

## 🎯 Core Features

### 1. **NFT Character Minting**
- Mint unique character NFTs with customizable stats
- 5 character types: Dragon Warrior, Elven Archer, Orc Berserker, Mage Scholar, Paladin Knight
- Each character has Attack, Defense, and Speed attributes
- Level and experience system for character progression

### 2. **Battle System**
- Strategic turn-based combat using character stats
- Battle outcomes recorded on-chain
- Experience points and level progression
- Visual battle progression with real-time feedback

### 3. **NFT Marketplace**
- Trade characters with other players
- List NFTs for sale with custom prices
- Buy and sell functionality
- All transactions recorded on blockchain

### 4. **Multi-Wallet Support**
- Seamless wallet switching
- Support for multiple MetaMask accounts
- Real-time account switching without page reload

## 🎲 Game Rules

### Character Stats
- **Attack**: Determines damage dealt in battles
- **Defense**: Reduces damage received
- **Speed**: Affects turn order and critical hit chances
- **Level**: Increases with experience gained from battles
- **Experience**: Earned by participating in battles

### Battle Mechanics
1. **Initiating Battle**: Select your character and choose an opponent
2. **Battle Resolution**: Outcomes determined by character stats and randomization
3. **Experience Gain**: Winners receive experience points
4. **Level Progression**: Characters level up when experience thresholds are met
5. **Stat Improvements**: Higher levels increase character capabilities

### Trading Rules
1. **Listing**: Set custom prices for your NFTs
2. **Buying**: Purchase NFTs from other players
3. **Ownership**: All transfers recorded on-chain
4. **Fees**: Minimal gas fees for all transactions

## 🛠 Technical Architecture

### Smart Contracts
- **GameAssetNFT.sol**: ERC721 contract for character NFTs
- **GameLogic.sol**: Battle system and game mechanics
- **Marketplace.sol**: NFT trading functionality

### Frontend
- **React**: Modern UI with responsive design
- **Ethers.js**: Web3 integration and contract interactions
- **Tailwind CSS**: Styling and animations
- **MetaMask**: Wallet connection and transaction signing

### Blockchain Integration
- **Network**: Ethereum Sepolia Testnet
- **Standard**: ERC721 for NFT functionality
- **Transactions**: All game actions recorded on-chain
- **Transparency**: Publicly verifiable game state

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MetaMask wallet
- Sepolia testnet ETH (get from [faucets](https://sepoliafaucet.com/))

### Local Development

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd chaingame-v2
   ```

2. **Install dependencies**
   ```bash
   npm install
   cd frontend
   npm install
   ```

3. **Start local blockchain**
   ```bash
   npx hardhat node
   ```

4. **Deploy contracts**
   ```bash
   npx hardhat run scripts/deploy.js --network localhost
   ```

5. **Start frontend**
   ```bash
   cd frontend
   npm start
   ```

### Production Deployment

1. **Deploy contracts to Sepolia**
   ```bash
   npx hardhat run scripts/deploy.js --network sepolia
   ```

2. **Deploy frontend to Vercel**
   - Connect GitHub repository to Vercel
   - Set root directory to `frontend`
   - Configure environment variables
   - Deploy

## 📋 Demo Instructions

### For Judges/Presenters

1. **Access the Game**
   - Open the live demo URL
   - Ensure MetaMask is installed and unlocked

2. **Connect Wallet**
   - Click "Connect MetaMask"
   - Select your account
   - Confirm the connection

3. **Mint a Character**
   - Go to "Demo Gallery" tab
   - Choose a character (e.g., Dragon Warrior)
   - Click "Mint Character"
   - Confirm transaction in MetaMask

4. **Battle System**
   - Go to "Battles" tab
   - Select your character
   - Click "Start Battle"
   - Watch battle progression in console
   - See victory/defeat results

5. **Wallet Switching**
   - Click the wallet icon to switch accounts
   - Connect different MetaMask account
   - See different character inventory

### Sample Transaction Hashes
```
Mint Transaction: 0x...
Battle Transaction: 0x...
Trade Transaction: 0x...
```

## 🧪 Testing

### Run Contract Tests
```bash
npx hardhat test
```

### Run Frontend Tests
```bash
cd frontend
npm test
```

### Test Features
- NFT minting functionality
- Battle system logic
- Marketplace trading
- Multi-wallet support

## 📁 Project Structure

```
chaingame-v2/
├── contracts/           # Smart contracts
│   ├── GameAssetNFT.sol
│   ├── GameLogic.sol
│   └── Marketplace.sol
├── frontend/            # React frontend
│   ├── src/
│   │   ├── hooks/useGameContract.js
│   │   ├── components/
│   │   └── App.js
│   └── package.json
├── scripts/             # Deployment scripts
│   └── deploy.js
├── test/                # Contract tests
└── README.md
```

## 🔧 Configuration

### Environment Variables
```bash
REACT_APP_NETWORK=sepolia
REACT_APP_CHAIN_ID=11155111
REACT_APP_NFT_CONTRACT=<contract_address>
REACT_APP_GAME_LOGIC_CONTRACT=<contract_address>
REACT_APP_MARKETPLACE_CONTRACT=<contract_address>
```

### MetaMask Setup
1. Add Sepolia Testnet network
2. Import or create test accounts
3. Get testnet ETH from faucets
4. Connect to the game

## 🎯 Future Enhancements

- **Multiplayer Battles**: PvP combat system
- **Character Evolution**: Visual upgrades and new abilities
- **Guild System**: Team-based gameplay
- **Tournament Mode**: Competitive events with prizes
- **Mobile App**: React Native version

## 📞 Support

For questions or issues:
- Check the [Deployment Guide](DEPLOYMENT_GUIDE.md)
- Review the [Judge Presentation Guide](JUDGE_PRESENTATION_GUIDE.md)
- Open an issue in the GitHub repository

## 📄 License

This project is licensed under the MIT License.

---

**ChainQuest - Where blockchain meets gaming! 🎮⚡**
