/**
 * FAQ Data - Single Source of Truth
 * Used by both Landing Page and Dashboard FAQ Modal
 * 
 * Designed for first-time visitors who may not understand crypto/blockchain.
 * Focus on: What is this? Is it real? How much? What do I get?
 */

export type FAQIconName = 
  | 'help' | 'tree' | 'coin' | 'game' | 'lightning' 
  | 'gift' | 'wallet' | 'water' | 'trophy' | 'globe' | 'secure';

export interface FAQItem {
  iconName: FAQIconName;
  question: string;
  answer: string;
  // For rich content in Landing Page
  answerHtml?: string;
}

export const faqItems: FAQItem[] = [
  // 1. FIRST QUESTION: What is this?
  {
    iconName: 'help',
    question: 'What is LumaRoots?',
    answer: `LumaRoots is a tree planting platform where your donations plant real trees around the world.

What makes us different:
• Real trees planted through Tree-Nation (certified reforestation partner)
• Digital certificate as permanent proof of your contribution  
• Virtual garden to track and grow your forest
• Every transaction is transparent and verifiable

Think of it as donating to plant trees, but with proof you can keep forever and a fun way to stay engaged.`
  },
  
  // 2. TRUST: Is this real?
  {
    iconName: 'tree',
    question: 'Are the trees actually real?',
    answer: `Yes, 100% real trees planted in real forests!

We partner with Tree-Nation, trusted by 9,000+ companies including Samsung and L'Oréal. They've planted 30+ million trees across 50+ countries since 2006.

When you donate:
• Local communities plant your tree in the ground
• You get GPS coordinates and species information
• Tree-Nation guarantees replanting if a tree doesn't survive

You can even visit tree-nation.com to verify your tree independently.`
  },
  
  // 3. PRACTICAL: How much?
  {
    iconName: 'coin',
    question: 'How much does it cost to plant a tree?',
    answer: `Trees start from around €0.30 (yes, less than a euro!).

Price varies by species and location:
• Budget-friendly: Mangroves, Acacia (~€0.30-3)
• Popular: Moringa, Fruit trees (~€3-10)  
• Premium: Mahogany, Endemic species (~€10-25)

There's no minimum - plant one tree or a hundred. Every tree counts!`
  },
  
  // 4. BARRIER: Do I need crypto?
  {
    iconName: 'wallet',
    question: 'Do I need cryptocurrency to use LumaRoots?',
    answer: `You'll need MNT (Mantle tokens) to plant trees, but don't panic! We've designed everything to be beginner-friendly:

• Sign up with just your email or Google account (no crypto wallet needed)
• We create a secure wallet for you automatically  
• Step-by-step guidance throughout the entire process
• Helpful tooltips explain any unfamiliar terms

Never used crypto before? No problem! Our onboarding is built specifically for first-time users. Most people complete their first tree planting in under 5 minutes - even if they've never touched cryptocurrency.

We believe saving the planet shouldn't require a tech degree. 🌱`
  },
  
  // 5. VALUE PROP: Why not donate directly?
  {
    iconName: 'lightning',
    question: 'Why use LumaRoots instead of donating directly to Tree-Nation?',
    answer: `Great question! Here's what LumaRoots adds:

1. Permanent Proof
Your certificate is stored on blockchain - it can never be lost, deleted, or faked. Traditional email receipts can disappear.

2. Lower Fees  
We use Mantle Network where transaction fees are less than $0.01. More of your money goes to actual trees.

3. Stay Engaged
With your virtual garden, daily watering, and streaks, you stay connected to your impact instead of donating once and forgetting.

4. Transparent
Every transaction is publicly visible. You can verify exactly where your money went.

You still get a real Tree-Nation tree - we just make the experience better!`
  },
  
  // 6. BENEFIT: What do I get?
  {
    iconName: 'gift',
    question: 'What do I receive when I plant a tree?',
    answer: `When you plant a tree, you receive:

🌳 Real Tree
An actual tree planted by local communities with GPS location

📜 Digital Certificate  
Permanent proof on blockchain with tree details, species, and CO₂ impact

🎮 Virtual Tree
A tree in your personal 3D forest that grows as you engage

⭐ Points
Earn points for planting, daily watering, and maintaining streaks

🏆 Leaderboard Rank
Compete with other tree planters worldwide

It's not just a donation - it's an ongoing experience!`
  },
  
  // 7. GAMIFICATION: Explain virtual garden
  {
    iconName: 'game',
    question: 'What is the virtual garden and daily watering?',
    answer: `The virtual garden is your personal 3D forest that grows as you plant and engage.

How it works:
• Every tree you plant appears in your virtual forest
• "Water" your trees once daily (free, takes 2 seconds)
• Build streaks for bonus points
• Watch your forest grow from seedlings to full trees

Why we added this:
Most people donate once and forget. The virtual garden gives you a reason to come back, stay connected to your impact, and build a habit of environmental awareness.

It's like a Tamagotchi, but for real trees! 🌱`
  },
  
  // 8. ONBOARDING: How to start (simplified)
  {
    iconName: 'globe',
    question: 'How do I get started?',
    answer: `Getting started takes less than 5 minutes:

Step 1: Sign Up
Click "Start Planting" and sign up with email or Google. No downloads needed.

Step 2: Get MNT Tokens
You'll need MNT (Mantle tokens) to plant. You can get them from crypto exchanges or ask someone to send you some.

Step 3: Choose Your Tree  
Browse 44+ reforestation projects and pick a tree species you like.

Step 4: Plant & Receive Certificate
Confirm your donation, and within minutes your tree is planted and certificate is ready!

Step 5: Grow Your Forest
Come back daily to water your trees and watch your forest grow.

New to crypto? Don't worry - our app walks you through everything!`
  },
  
  // 9. TECHNICAL (simplified): Why blockchain?
  {
    iconName: 'secure',
    question: 'Why does LumaRoots use blockchain?',
    answer: `We use blockchain (specifically Mantle Network) for two simple reasons:

1. Proof That Can't Be Faked
Your tree certificate is stored permanently on blockchain. Unlike email receipts that can be lost or faked, this proof exists forever and anyone can verify it.

2. Almost Zero Fees
Traditional payment processors take 3-5% of your donation. On Mantle, fees are less than $0.01, so nearly 100% of your money goes to actual tree planting.

Think of blockchain as a shared record book that no one can erase or manipulate. Your contribution is written there permanently.

You don't need to understand how it works - just know your donation is secure and transparent!`
  },
  
  // 10. TRUST: Security
  {
    iconName: 'trophy',
    question: 'Is LumaRoots safe and trustworthy?',
    answer: `Yes! Here's why you can trust LumaRoots:

✅ Verified Partner
Tree-Nation is a certified B-Corp trusted by major companies worldwide.

✅ Transparent Transactions  
Every donation is recorded on public blockchain - anyone can audit.

✅ Secure Login
We use Privy for authentication - same security used by major Web3 apps.

✅ Real Proof
Each tree has a unique ID verifiable on tree-nation.com.

✅ No Hidden Fees
What you see is what you pay. Transaction fees are under $0.01.

We're also participants in the Mantle Network ecosystem, backed by one of the largest blockchain communities.`
  }
];

// Get FAQ for landing page (all 10 core questions)
export const getLandingPageFAQ = () => faqItems.slice(0, 10);

// Get all FAQ for dashboard modal  
export const getAllFAQ = () => faqItems;
