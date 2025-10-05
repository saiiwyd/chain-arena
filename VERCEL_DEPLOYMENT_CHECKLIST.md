# Vercel Deployment Checklist

## 📁 Files to Include in GitHub Repository

### ✅ **Frontend Directory (Required)**
```
frontend/
├── package.json          ✅ Required
├── package-lock.json     ✅ Required
├── src/                  ✅ Required
│   ├── App.js
│   ├── App.css
│   ├── index.js
│   ├── index.css
│   ├── hooks/
│   │   └── useGameContract.js
│   ├── components/
│   │   ├── BlockchainDashboard.js
│   │   └── TransactionExplorer.js
│   └── config/
│       └── contracts.js
├── public/               ✅ Required
│   ├── index.html
│   ├── favicon.ico
│   └── manifest.json
├── tailwind.config.js    ✅ Required
├── postcss.config.js     ✅ Required
├── vercel.json          ✅ Required (for Vercel config)
├── env.example          ✅ Required (template)
└── README.md            ✅ Recommended
```

### ✅ **Root Directory Files**
```
├── .gitignore           ✅ Required
├── package.json         ✅ Required (if using workspace)
├── README.md            ✅ Recommended
├── contracts/           ✅ Recommended (for reference)
│   ├── GameAssetNFT.sol
│   ├── GameLogic.sol
│   └── Marketplace.sol
├── scripts/             ✅ Recommended
│   └── deploy.js
├── hardhat.config.js    ✅ Recommended
├── DEPLOYMENT_GUIDE.md  ✅ Recommended
└── JUDGE_PRESENTATION_GUIDE.md ✅ Recommended
```

### ❌ **Files to EXCLUDE (in .gitignore)**
```
node_modules/            ❌ Never commit
build/                   ❌ Never commit
.env                     ❌ Never commit
.env.local               ❌ Never commit
cache/                   ❌ Never commit
artifacts/               ❌ Never commit
.vercel/                 ❌ Never commit
```

## 🚀 Vercel Deployment Steps

### 1. **Prepare Repository**
```bash
# Ensure all files are committed
git add .
git commit -m "Prepare for Vercel deployment"
git push origin main
```

### 2. **Vercel Configuration**
- **Framework Preset**: Create React App
- **Root Directory**: `frontend`
- **Build Command**: `npm run build`
- **Output Directory**: `build`
- **Install Command**: `npm install`

### 3. **Environment Variables (in Vercel Dashboard)**
```
REACT_APP_NETWORK=localhost
REACT_APP_CHAIN_ID=31337
REACT_APP_NFT_CONTRACT=0x5FbDB2315678afecb367f032d93F642f64180aa3
REACT_APP_GAME_LOGIC_CONTRACT=0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
REACT_APP_MARKETPLACE_CONTRACT=0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0
```

### 4. **Network Setup for Judges**
For public access, deploy contracts to Sepolia testnet:
```bash
# Deploy to Sepolia
npx hardhat run scripts/deploy.js --network sepolia

# Update Vercel environment variables with Sepolia addresses
```

## 📋 Pre-Deployment Checklist

### Frontend Files ✅
- [ ] `frontend/package.json` exists
- [ ] `frontend/src/` directory with all components
- [ ] `frontend/public/index.html` exists
- [ ] `frontend/vercel.json` configured
- [ ] `frontend/env.example` created
- [ ] All imports in `useGameContract.js` work
- [ ] No hardcoded localhost URLs

### Repository Structure ✅
- [ ] `.gitignore` excludes build files
- [ ] No `node_modules/` in repository
- [ ] No `.env` files committed
- [ ] `README.md` with setup instructions
- [ ] Contract addresses configurable via env vars

### Code Quality ✅
- [ ] No console errors in browser
- [ ] All React components render correctly
- [ ] MetaMask integration works
- [ ] Environment variables used properly
- [ ] Build command succeeds locally

## 🔧 Troubleshooting

### Common Issues:
1. **Build Fails**: Check `package.json` scripts
2. **Import Errors**: Verify all file paths
3. **Environment Variables**: Ensure proper `REACT_APP_` prefix
4. **Contract Addresses**: Update for target network

### Local Testing:
```bash
cd frontend
npm install
npm run build
npm install -g serve
serve -s build
```

## 📊 Vercel Settings

### Build Settings:
- **Framework**: Create React App
- **Build Command**: `npm run build`
- **Output Directory**: `build`
- **Install Command**: `npm install`
- **Development Command**: `npm start`

### Environment Variables:
- Add all `REACT_APP_` variables in Vercel dashboard
- Use production values for public deployment
- Use localhost values for development

## 🎯 Success Criteria

Your deployment is successful when:
- ✅ Vercel build completes without errors
- ✅ App loads at the Vercel URL
- ✅ MetaMask connection works
- ✅ Contract interactions function
- ✅ All features work as expected
- ✅ Mobile responsive design works
- ✅ HTTPS enabled automatically

## 📱 Sharing with Judges

Once deployed:
1. Share the Vercel URL with judges
2. Provide MetaMask setup instructions
3. Include Sepolia testnet configuration
4. Share some testnet ETH if needed
5. Walk through the demo features

---

**Ready to deploy? Follow this checklist and your ChainQuest will be live on Vercel! 🚀**
