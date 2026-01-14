# 🌱 LumaRoots - Plant Real Trees with Web3

<div align="center">

![LumaRoots](https://img.shields.io/badge/LumaRoots-Plant%20Trees%20with%20Web3-22c55e?style=for-the-badge)

**A gamified Web3 platform connecting digital actions to real-world reforestation**

[![Built on Mantle](https://img.shields.io/badge/Built%20on-Mantle-000000?style=flat-square)](https://mantle.xyz)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square)](https://typescriptlang.org)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

[Live Demo](https://lumaroots.pages.dev) • [Smart Contract](https://sepolia.mantlescan.xyz/address/0x738AEce732a90688a85B45FB700f8197E75a4995) • [Backend API](https://github.com/dwlpra/lumaroots-be)

</div>

---

## Overview

LumaRoots bridges the gap between blockchain technology and environmental impact. Users plant virtual trees that fund real tree planting through our partner organizations. Each tree is represented as an NFT certificate, creating a transparent and verifiable record of your environmental contribution.

### Key Features

- **Plant Real Trees** - Every purchase funds actual tree planting through verified partners
- **Gamification** - Earn points, level up, and unlock achievements as you grow your forest
- **NFT Certificates** - Each tree comes with an on-chain certificate proving your contribution
- **Daily Watering** - Engage with your trees daily to earn bonus points
- **Leaderboards** - Compete globally to be the top environmental contributor
- **Free Tree Claim** - New users can claim one free tree to get started
- **Premium Shop** - Unlock premium tree species and decorations for your virtual forest

## Getting Started

### Prerequisites

- Node.js 22+
- pnpm (`corepack enable pnpm`)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/dwlpra/lumaroots-fe.git
   cd lumaroots-fe
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Configure environment variables**
   
   Create a .env file:
   ```
   VITE_PRIVY_APP_ID=your_privy_app_id
   VITE_API_BASE_URL=https://your-backend-api.com
   VITE_NETWORK=sepolia
   ```

4. **Start development server**
   ```bash
   pnpm dev
   ```

5. **Open browser** at http://localhost:5173

## Deployment

```bash
pnpm build
```

Deploy the `dist` folder to any static hosting (Cloudflare Pages, Vercel, Netlify, etc.)

### Environment Variables

| Variable | Description |
|----------|-------------|
| VITE_PRIVY_APP_ID | Privy application ID |
| VITE_API_BASE_URL | Backend API endpoint |
| VITE_NETWORK | mainnet or sepolia |

## Tech Stack

| Category | Technologies |
|----------|-------------|
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS 4, Framer Motion |
| **Web3** | Privy, Wagmi v3, Viem |
| **3D** | React Three Fiber, Three.js |
| **Smart Contract** | Solidity, UUPS Proxy, OpenZeppelin |

## Project Structure

```
src/
├── components/
│   ├── ui/              # Reusable UI components
│   ├── landing/         # Landing page sections
│   ├── game/            # Game interface
│   ├── tabs/            # Tab content (Forest, Shop, etc.)
│   └── layout/          # Header, navigation
├── hooks/               # Custom React hooks
├── config/              # App configuration
├── context/             # React contexts
├── services/            # API services
├── types/               # TypeScript definitions
└── utils/               # Utility functions
```

## Smart Contract

**Address (Mantle Sepolia):** 0x738AEce732a90688a85B45FB700f8197E75a4995

View on MantleScan: https://sepolia.mantlescan.xyz/address/0x738AEce732a90688a85B45FB700f8197E75a4995

### Key Functions
- purchaseTree(speciesId, projectId) - Purchase a tree
- claimFreeTree() - Claim free starter tree
- waterPlant(purchaseId) - Daily watering for points
- redeemPointsForTree(numberOfTrees) - Redeem points for trees

## License

MIT License - see LICENSE file for details.

## Acknowledgments

- Mantle Network (https://mantle.xyz) - Scalable L2 infrastructure
- Privy (https://privy.io) - Seamless Web3 authentication

---

**Built with love for a greener future**
