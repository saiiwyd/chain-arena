# IPFS Metadata Deployment Guide

## 🎨 NFT Art & Metadata Setup

This guide will help you upload the NFT art and metadata to IPFS for your ChainQuest characters.

## 📁 Metadata Files

The metadata files are already created in the `metadata/` directory:

- `dragon-warrior.json` - Legendary Fire character
- `elven-archer.json` - Rare Wind character  
- `orc-berserker.json` - Epic Earth character
- `mage-scholar.json` - Uncommon Arcane character
- `paladin-knight.json` - Epic Light character

## 🚀 Upload to IPFS

### Option 1: Pinata (Recommended)

1. **Sign up at [Pinata.cloud](https://pinata.cloud)**
2. **Upload Character Images**:
   - Create 5 character images (PNG/JPG, 512x512 recommended)
   - Upload each image to Pinata
   - Copy the IPFS hash for each image

3. **Update Metadata Files**:
   - Replace `ipfs://QmDragonWarriorImage` with your actual IPFS hash
   - Replace `ipfs://QmElvenArcherImage` with your actual IPFS hash
   - Continue for all 5 characters

4. **Upload Metadata Files**:
   - Upload each JSON metadata file to Pinata
   - Copy the IPFS hash for each metadata file

### Option 2: IPFS Desktop

1. **Download [IPFS Desktop](https://github.com/ipfs/ipfs-desktop)**
2. **Install and start IPFS Desktop**
3. **Add files to IPFS**:
   - Drag and drop character images
   - Drag and drop metadata JSON files
   - Copy the IPFS hashes

### Option 3: Web3.Storage

1. **Sign up at [Web3.Storage](https://web3.storage)**
2. **Upload files** using their web interface
3. **Copy IPFS hashes** for each file

## 🔧 Update Contract Deployment

After uploading to IPFS, update your deployment script to use the real metadata URLs:

```javascript
// In scripts/deploy.js, update the metadata URLs
const mintTx = await gameAssetNFT.mintAsset(
  deployer.address,
  "ipfs://QmYourActualDragonWarriorMetadataHash", // Replace with real hash
  0, // CHARACTER
  75, // attack
  60, // defense
  50  // speed
);
```

## 📝 Sample IPFS Hashes

Here are the metadata IPFS hashes you should get after upload:

```
Dragon Warrior: ipfs://QmDragonWarriorMetadataHash
Elven Archer: ipfs://QmElvenArcherMetadataHash
Orc Berserker: ipfs://QmOrcBerserkerMetadataHash
Mage Scholar: ipfs://QmMageScholarMetadataHash
Paladin Knight: ipfs://QmPaladinKnightMetadataHash
```

## 🎯 Character Art Requirements

### Image Specifications:
- **Format**: PNG or JPG
- **Size**: 512x512 pixels (recommended)
- **Style**: Consistent art style across all characters
- **Background**: Transparent or solid color

### Character Designs:
- **Dragon Warrior**: Fire-themed, dragon-like features
- **Elven Archer**: Forest-themed, pointed ears, bow
- **Orc Berserker**: Dark, muscular, battle scars
- **Mage Scholar**: Robes, staff, magical aura
- **Paladin Knight**: Armor, shield, holy symbols

## 🔗 Update Frontend

After getting IPFS hashes, update the frontend to use real metadata:

```javascript
// In frontend/src/App.js, update demoCharacters
const demoCharacters = [
  { 
    name: "Dragon Warrior", 
    type: 0, 
    attack: 85, 
    defense: 70, 
    speed: 60, 
    emoji: "🐉", 
    description: "Legendary dragon warrior with high attack power",
    metadataUrl: "ipfs://QmYourActualDragonWarriorMetadataHash"
  },
  // ... update all characters
];
```

## 🧪 Testing

1. **Deploy contracts** with real IPFS metadata
2. **Mint test NFTs** to verify metadata loads
3. **Check OpenSea** (if on mainnet) to see if metadata displays
4. **Test marketplace** functionality

## 📊 Metadata Standards

The metadata follows the [OpenSea metadata standard](https://docs.opensea.io/docs/metadata-standards):

- ✅ `name`: Character name
- ✅ `description`: Character description
- ✅ `image`: IPFS URL to character image
- ✅ `attributes`: Array of character stats and traits
- ✅ `external_url`: Link to character page
- ✅ `background_color`: Hex color for display
- ✅ `animation_url`: Optional animated version

## 🎮 Demo Video Integration

For your demo video, you can show:

1. **Character Selection**: Browse different character types
2. **Metadata Display**: Show character stats and description
3. **IPFS Loading**: Demonstrate metadata loading from IPFS
4. **Marketplace**: Show how metadata appears in listings

## 🔧 Troubleshooting

### Common Issues:
- **Metadata not loading**: Check IPFS hash is correct
- **Images not displaying**: Verify image IPFS hash
- **Slow loading**: Use IPFS gateways or pin services
- **Metadata errors**: Validate JSON format

### IPFS Gateways:
- `https://ipfs.io/ipfs/`
- `https://gateway.pinata.cloud/ipfs/`
- `https://cloudflare-ipfs.com/ipfs/`

## 📋 Checklist

- [ ] Create 5 character images (512x512)
- [ ] Upload images to IPFS
- [ ] Update metadata files with image IPFS hashes
- [ ] Upload metadata files to IPFS
- [ ] Update deployment script with metadata hashes
- [ ] Deploy contracts with real metadata
- [ ] Test NFT minting and metadata loading
- [ ] Verify metadata displays correctly
- [ ] Test marketplace functionality
- [ ] Document IPFS hashes for submission

---

**Your ChainQuest characters will have beautiful, decentralized metadata! 🎨✨**
