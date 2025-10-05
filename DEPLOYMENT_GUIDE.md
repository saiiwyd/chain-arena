# ChainQuest Deployment Guide

## 🚀 Deploying to Vercel

### Prerequisites
- GitHub repository with your ChainQuest code
- Vercel account (free tier works perfectly)
- MetaMask configured for your target network

### Step 1: Prepare Your Repository

1. **Ensure your code is pushed to GitHub**
   ```bash
   git add .
   git commit -m "Prepare for Vercel deployment"
   git push origin main
   ```

2. **Update contract addresses** in `frontend/src/hooks/useGameContract.js` if deploying to a different network

### Step 2: Deploy to Vercel

#### Method 1: GitHub Integration (Recommended)
1. Go to [vercel.com](https://vercel.com)
2. Sign in with your GitHub account
3. Click "New Project"
4. Import your ChainQuest repository
5. Set build settings:
   - **Framework Preset**: Create React App
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `build`

#### Method 2: Vercel CLI
```bash
# Install Vercel CLI
npm i -g vercel

# Navigate to frontend directory
cd frontend

# Deploy
vercel

# Follow the prompts
```

### Step 3: Configure Environment Variables

In your Vercel dashboard:
1. Go to Project Settings → Environment Variables
2. Add these variables:

```
REACT_APP_NETWORK=localhost
REACT_APP_CHAIN_ID=31337
REACT_APP_NFT_CONTRACT=0x5FbDB2315678afecb367f032d93F642f64180aa3
REACT_APP_GAME_LOGIC_CONTRACT=0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
REACT_APP_MARKETPLACE_CONTRACT=0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0
```

### Step 4: Update Contract Configuration

Update `frontend/src/hooks/useGameContract.js` to use environment variables:

```javascript
const CONTRACTS = {
  NFT: process.env.REACT_APP_NFT_CONTRACT || "0x5FbDB2315678afecb367f032d93F642f64180aa3",
  GAME_LOGIC: process.env.REACT_APP_GAME_LOGIC_CONTRACT || "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512",
  MARKETPLACE: process.env.REACT_APP_MARKETPLACE_CONTRACT || "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0"
};
```

## 🌐 Network Considerations

### For Local Development
- Keep contracts on localhost
- Users need to run `npx hardhat node` locally
- MetaMask needs to connect to `http://localhost:8545`

### For Public Demo (Recommended for Judges)
1. **Deploy contracts to Sepolia testnet**:
   ```bash
   npx hardhat run scripts/deploy.js --network sepolia
   ```

2. **Update Vercel environment variables**:
   ```
   REACT_APP_NETWORK=sepolia
   REACT_APP_CHAIN_ID=11155111
   REACT_APP_NFT_CONTRACT=<your_sepolia_nft_address>
   REACT_APP_GAME_LOGIC_CONTRACT=<your_sepolia_game_address>
   REACT_APP_MARKETPLACE_CONTRACT=<your_sepolia_marketplace_address>
   ```

3. **Get Sepolia ETH** from [faucets](https://sepoliafaucet.com/)

### For Production
- Deploy to Ethereum mainnet
- Update all environment variables
- Ensure proper security measures

## 📱 MetaMask Configuration

### For Localhost
1. Add Custom RPC:
   - Network Name: `Hardhat Local`
   - RPC URL: `http://localhost:8545`
   - Chain ID: `31337`

### For Sepolia
1. Add network in MetaMask:
   - Network Name: `Sepolia Test Network`
   - RPC URL: `https://sepolia.infura.io/v3/YOUR_INFURA_KEY`
   - Chain ID: `11155111`

## 🎯 Judge Presentation Setup

### Recommended Approach:
1. **Deploy to Sepolia testnet** for public access
2. **Deploy frontend to Vercel** for easy sharing
3. **Create judge accounts** with testnet ETH
4. **Share Vercel URL** with judges

### Demo Script:
1. Share Vercel URL with judges
2. Guide them to add Sepolia network in MetaMask
3. Send them some Sepolia ETH for testing
4. Walk through the demo features

## 🔧 Troubleshooting

### Common Issues:
1. **"Invalid Network"**: Check MetaMask network configuration
2. **"Contract not found"**: Verify contract addresses
3. **"Transaction failed"**: Ensure sufficient testnet ETH
4. **"Connection failed"**: Check if contracts are deployed

### Debug Steps:
1. Check browser console for errors
2. Verify MetaMask network
3. Confirm contract addresses
4. Test with Sepolia testnet

## 📊 Performance Optimization

### Vercel Optimizations:
- Automatic CDN deployment
- Edge functions for API calls
- Automatic HTTPS
- Global edge network

### React Optimizations:
- Code splitting (already implemented)
- Lazy loading components
- Optimized bundle size
- Fast refresh for development

## 🚀 Going Live

### Final Checklist:
- [ ] Contracts deployed to target network
- [ ] Environment variables configured
- [ ] MetaMask network added
- [ ] Test transactions successful
- [ ] All features working
- [ ] Vercel URL shared with judges

### Post-Deployment:
- Monitor Vercel analytics
- Check for any console errors
- Test on different devices
- Gather feedback from judges

---

**Your ChainQuest game will be live and accessible to judges worldwide! 🌍**
