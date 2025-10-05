# ChainGameV2 Deployment Guide

This document provides comprehensive instructions for deploying and managing the ChainGameV2 smart contracts.

## 🚀 Quick Start

### Prerequisites

1. **Node.js** (v16 or higher)
2. **npm** or **yarn**
3. **Hardhat** configured
4. **Environment Variables** set up (see Environment Setup)

### Basic Deployment

```bash
# Install dependencies
npm install

# Deploy to local Hardhat network
npm run deploy

# Deploy to Sepolia testnet
npm run deploy:sepolia

# Deploy to Ethereum mainnet
npm run deploy:mainnet

# Verify deployment
npm run verify

# Rollback if needed
npm run rollback
```

## 📋 Contract Architecture

The ChainGameV2 system consists of three main contracts:

1. **GameAssetNFT** - ERC721 NFT contract for game assets
2. **GameLogic** - Game mechanics and battle system
3. **Marketplace** - Trading and auction system

## 🔧 Environment Setup

Create a `.env` file in the project root:

```env
# Network Configuration
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_KEY
MAINNET_RPC_URL=https://mainnet.infura.io/v3/YOUR_KEY

# Wallet Configuration  
SEPOLIA_PRIVATE_KEY=your_private_key_here
MAINNET_PRIVATE_KEY=your_private_key_here

# Etherscan API Keys
ETHERSCAN_API_KEY=your_etherscan_api_key
POLYGONSCAN_API_KEY=your_polygonscan_api_key  
ARBISCAN_API_KEY=your_arbiscan_api_key
```

## 🔍 Deployment Process

### 1. Pre-Deployment Checklist

- [ ] Environment variables configured
- [ ] Sufficient wallet balance (check minimum requirements)
- [ ] Contracts compiled successfully (`npm run compile`)
- [ ] Network configuration verified

### 2. Gas Optimization

The deployment script automatically:
- Estimates gas costs before deployment
- Uses appropriate gas prices for each network
- Implements transaction confirmation waiting

### 3. Contract Verification

Contracts are automatically verified on:
- Etherscan (Sepolia, Mainnet)
- Polygonscan (Polygon)
- Arbiscan (Arbitrum)

### 4. Permissions Setup

After deployment, ensure:
- Marketplace has proper NFT approvals
- GameLogic can interact with NFT contract
- Proper access control is configured

## 📊 Gas Cost Estimation

Approximate deployment costs:

| Network | GameAssetNFT | GameLogic | Marketplace | Total (ETH) |
|---------|-------------|-----------|-------------|-------------|
| Sepolia | ~0.015 | ~0.012 | ~0.010 | ~0.037 |
| Mainnet | ~0.150 | ~0.120 | ~0.100 | ~0.370 |
| Polygon | ~0.010 | ~0.008 | ~0.007 | ~0.025 |

## 🔒 Security Features

### Built-in Security Measures

1. **ReentrancyGuard** - Marketplace protection
2. **Access Control** - Ownable pattern for NFT contract
3. **Input Validation** - Comprehensive parameter validation
4. **Gas Optimization** - Efficient storage patterns

### Post-Deployment Security

1. **Contract Monitoring** - Set up event monitoring
2. **Access Control Review** - Verify ownership and permissions
3. **Multi-sig Setup** - Consider multi-signature for critical functions
4. **Upgrade Path** - Plan for future contract upgrades

## 🚨 Troubleshooting

### Common Issues

**1. Insufficient Balance**
```
Error: insufficient balance for deployment
```
Solution: Ensure wallet has minimum ETH for gas

**2. Gas Estimation Failed**
```
Warning: Gas estimation failed
```
Solution: Check network connectivity and contract compilation

**3. Contract Verification Failed**
```
Warning: Verification failed
```
Solution: Check API keys and network configuration

**4. Permission Denied**
```
Error: unauthorized access
```
Solution: Verify wallet has deploy permissions

### Recovery Procedures

**Rollback Deployment**
```bash
npm run rollback
```

**Manual Verification**
```bash
npx hardhat verify --network sepolia DEPLOYED_CONTRACT_ADDRESS "constructor_arg1" "constructor_arg2"
```

## 📝 Post-Deployment Tasks

### 1. Update Frontend Configuration

Update your frontend application with new contract addresses from `deployed-addresses.json`.

### 2. Set Up Monitoring

Consider implementing:
- Contract event monitoring
- Gas usage tracking  
- Error rate monitoring
- Balance tracking

### 3. Test Integration

Run comprehensive tests:
```bash
npm run verify  # Test contract connectivity
# Run your application's test suite
```

### 4. Configure Permissions

Ensure proper access control:
- Review contract ownership
- Configure marketplace permissions
- Set up admin roles if needed

## 🔄 Upgrade Strategy

### For Future Updates

1. **Proxy Pattern** - Consider upgrading to upgradeable proxies
2. **Multiple Contracts** - Deploy new versions alongside old ones
3. **Migration Scripts** - Create user migration tools
4. **Graceful Sunset** - Plan deprecation of old contracts

## 📞 Support

For deployment issues:
1. Check this documentation
2. Review Hardhat documentation
3. Check network status and gas prices
4. Verify environment configuration

## 📋 Deployment Checklist

### Pre-Deployment
- [ ] Dependencies installed
- [ ] Environment variables set
- [ ] Wallet balance sufficient
- [ ] Network configuration correct
- [ ] Contracts compiled successfully

### During Deployment  
- [ ] Monitor gas costs
- [ ] Wait for confirmations
- [ ] Note contract addresses
- [ ] Save deployment info

### Post-Deployment
- [ ] Verify contract verification
- [ ] Test contract connectivity
- [ ] Update frontend configuration
- [ ] Set up monitoring
- [ ] Test full functionality

## 🎯 Best Practices

1. **Never deploy to mainnet** without thorough testing
2. **Always backup** your `deployed-addresses.json` file
3. **Use testnets** for validation before mainnet deployment
4. **Monitor gas prices** for cost optimization
5. **Keep environment variables** secure and separate
6. **Test rollback procedures** before production deployment
7. **Document any custom configurations** for team reference

---

*This deployment guide is part of the ChainGameV2 project. For technical support or questions, refer to the project documentation or contact the development team.*
