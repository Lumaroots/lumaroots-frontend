/**
 * FAQ Section Component with Glossary Terms
 * 
 * This component renders the FAQ section with clickable glossary terms
 * for crypto/blockchain terminology that non-crypto users might not understand.
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { 
  MNT, 
  Blockchain, 
  Wallet, 
  Cryptocurrency,
  CryptoExchange,
  DigitalCertificate,
  MantleNetwork,
} from '../ui';

// FAQ Item type for icon mapping
type FAQIconName = 'help' | 'tree' | 'coin' | 'game' | 'lightning' | 'gift' | 'wallet' | 'water' | 'trophy' | 'globe' | 'secure';

interface FAQItemData {
  iconName: FAQIconName;
  question: string;
  answer: React.ReactNode;
}

// Icon mapping
const iconMap: Record<FAQIconName, string> = {
  help: '❓',
  tree: '🌳',
  coin: '💰',
  game: '🎮',
  lightning: '⚡',
  gift: '🎁',
  wallet: '👛',
  water: '💧',
  trophy: '🏆',
  globe: '🌍',
  secure: '🔒',
};

// FAQ Data with Glossary Terms embedded
const faqItemsWithGlossary: FAQItemData[] = [
  // 1. FIRST QUESTION: What is LumaRoots?
  {
    iconName: 'help',
    question: 'What is LumaRoots?',
    answer: (
      <>
        <p className="mb-3">
          LumaRoots is a tree planting platform where your donations plant real trees around the world.
        </p>
        <p className="mb-2 font-medium">What makes us different:</p>
        <ul className="list-disc list-inside space-y-1 mb-3 pl-2">
          <li>Real trees planted through Tree-Nation (certified reforestation partner)</li>
          <li><DigitalCertificate>Digital certificate</DigitalCertificate> as permanent proof of your contribution</li>
          <li>Virtual garden to track and grow your forest</li>
          <li>Every transaction is transparent and verifiable</li>
        </ul>
        <p>
          Think of it as donating to plant trees, but with proof you can keep forever and a fun way to stay engaged.
        </p>
      </>
    )
  },

  // 2. TRUST: Are the trees real?
  {
    iconName: 'tree',
    question: 'Are the trees actually real?',
    answer: (
      <>
        <p className="mb-3 font-medium text-green-600 dark:text-green-400">
          Yes, 100% real trees planted in real forests!
        </p>
        <p className="mb-3">
          We partner with Tree-Nation, trusted by 9,000+ companies including Samsung and L'Oréal. 
          They've planted 30+ million trees across 50+ countries since 2006.
        </p>
        <p className="mb-2 font-medium">When you donate:</p>
        <ul className="list-disc list-inside space-y-1 mb-3 pl-2">
          <li>Local communities plant your tree in the ground</li>
          <li>You get GPS coordinates and species information</li>
          <li>Tree-Nation guarantees replanting if a tree doesn't survive</li>
        </ul>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          You can even visit tree-nation.com to verify your tree independently.
        </p>
      </>
    )
  },

  // 3. PRACTICAL: How much does it cost?
  {
    iconName: 'coin',
    question: 'How much does it cost to plant a tree?',
    answer: (
      <>
        <p className="mb-3">
          Trees start from around <span className="text-green-600 dark:text-green-400 font-semibold">€0.30</span> (yes, less than a euro!).
        </p>
        <p className="mb-2 font-medium">Price varies by species and location:</p>
        <ul className="list-disc list-inside space-y-1 mb-3 pl-2">
          <li><span className="text-green-600 dark:text-green-400">Budget-friendly:</span> Mangroves, Acacia (~€0.30-3)</li>
          <li><span className="text-blue-600 dark:text-blue-400">Popular:</span> Moringa, Fruit trees (~€3-10)</li>
          <li><span className="text-purple-600 dark:text-purple-400">Premium:</span> Mahogany, Endemic species (~€10-25)</li>
        </ul>
        <p>
          There's no minimum - plant one tree or a hundred. Every tree counts!
        </p>
      </>
    )
  },

  // 4. BARRIER: Do I need cryptocurrency?
  {
    iconName: 'wallet',
    question: 'Do I need cryptocurrency to use LumaRoots?',
    answer: (
      <>
        <p className="mb-3">
          You'll need <MNT /> (Mantle tokens) to plant trees, but don't panic! We've designed everything to be beginner-friendly:
        </p>
        <ul className="list-disc list-inside space-y-1 mb-3 pl-2">
          <li>Sign up with just your email or Google account (no <Wallet>crypto wallet</Wallet> needed)</li>
          <li>We create a secure wallet for you automatically</li>
          <li>Step-by-step guidance throughout the entire process</li>
          <li>Helpful tooltips explain any unfamiliar terms</li>
        </ul>
        <p className="mb-3">
          Never used <Cryptocurrency>crypto</Cryptocurrency> before? No problem! Our onboarding is built specifically for first-time users. 
          Most people complete their first tree planting in under 5 minutes - even if they've never touched <Cryptocurrency>cryptocurrency</Cryptocurrency>.
        </p>
        <p className="text-green-600 dark:text-green-400">
          We believe saving the planet shouldn't require a tech degree. 🌱
        </p>
      </>
    )
  },

  // 5. VALUE PROP: Why use LumaRoots?
  {
    iconName: 'lightning',
    question: 'Why use LumaRoots instead of donating directly to Tree-Nation?',
    answer: (
      <>
        <p className="mb-3 font-medium">Great question! Here's what LumaRoots adds:</p>
        
        <div className="space-y-3">
          <div>
            <p className="font-medium text-green-600 dark:text-green-400">1. Permanent Proof</p>
            <p>Your certificate is stored on <Blockchain /> - it can never be lost, deleted, or faked. Traditional email receipts can disappear.</p>
          </div>
          
          <div>
            <p className="font-medium text-blue-600 dark:text-blue-400">2. Lower Fees</p>
            <p>We use <MantleNetwork /> where transaction fees are less than $0.01. More of your money goes to actual trees.</p>
          </div>
          
          <div>
            <p className="font-medium text-purple-600 dark:text-purple-400">3. Stay Engaged</p>
            <p>With your virtual garden, daily watering, and streaks, you stay connected to your impact instead of donating once and forgetting.</p>
          </div>
          
          <div>
            <p className="font-medium text-amber-600 dark:text-amber-400">4. Transparent</p>
            <p>Every transaction is publicly visible. You can verify exactly where your money went.</p>
          </div>
        </div>
        
        <p className="mt-3 text-gray-500 dark:text-gray-400">
          You still get a real Tree-Nation tree - we just make the experience better!
        </p>
      </>
    )
  },

  // 6. BENEFIT: What do I receive?
  {
    iconName: 'gift',
    question: 'What do I receive when I plant a tree?',
    answer: (
      <>
        <p className="mb-3 font-medium">When you plant a tree, you receive:</p>
        
        <div className="space-y-2">
          <p>🌳 <span className="font-medium">Real Tree</span> - An actual tree planted by local communities with GPS location</p>
          <p>📜 <span className="font-medium"><DigitalCertificate /></span> - Permanent proof on <Blockchain>blockchain</Blockchain> with tree details, species, and CO₂ impact</p>
          <p>🎮 <span className="font-medium">Virtual Tree</span> - A tree in your personal 3D forest that grows as you engage</p>
          <p>⭐ <span className="font-medium">Points</span> - Earn points for planting, daily watering, and maintaining streaks</p>
          <p>🏆 <span className="font-medium">Leaderboard Rank</span> - Compete with other tree planters worldwide</p>
        </div>
        
        <p className="mt-3 text-green-600 dark:text-green-400">
          It's not just a donation - it's an ongoing experience!
        </p>
      </>
    )
  },

  // 7. GAMIFICATION: Virtual garden explained
  {
    iconName: 'game',
    question: 'What is the virtual garden and daily watering?',
    answer: (
      <>
        <p className="mb-3">
          The virtual garden is your personal 3D forest that grows as you plant and engage.
        </p>
        
        <p className="mb-2 font-medium">How it works:</p>
        <ul className="list-disc list-inside space-y-1 mb-3 pl-2">
          <li>Every tree you plant appears in your virtual forest</li>
          <li>"Water" your trees once daily (free, takes 2 seconds)</li>
          <li>Build streaks for bonus points</li>
          <li>Watch your forest grow from seedlings to full trees</li>
        </ul>
        
        <p className="mb-2 font-medium">Why we added this:</p>
        <p className="mb-3">
          Most people donate once and forget. The virtual garden gives you a reason to come back, 
          stay connected to your impact, and build a habit of environmental awareness.
        </p>
        
        <p className="text-green-600 dark:text-green-400">
          It's like a Tamagotchi, but for real trees! 🌱
        </p>
      </>
    )
  },

  // 8. ONBOARDING: How to get started
  {
    iconName: 'globe',
    question: 'How do I get started?',
    answer: (
      <>
        <p className="mb-3">Getting started takes less than 5 minutes:</p>
        
        <div className="space-y-3">
          <div>
            <p className="font-medium text-green-600 dark:text-green-400">Step 1: Sign Up</p>
            <p>Click "Start Planting" and sign up with email or Google. No downloads needed.</p>
          </div>
          
          <div>
            <p className="font-medium text-blue-600 dark:text-blue-400">Step 2: Get <MNT>MNT Tokens</MNT></p>
            <p>You'll need <MNT /> (Mantle tokens) to plant. You can get them from <CryptoExchange>crypto exchanges</CryptoExchange> or ask someone to send you some.</p>
          </div>
          
          <div>
            <p className="font-medium text-purple-600 dark:text-purple-400">Step 3: Choose Your Tree</p>
            <p>Browse 44+ reforestation projects and pick a tree species you like.</p>
          </div>
          
          <div>
            <p className="font-medium text-amber-600 dark:text-amber-400">Step 4: Plant & Receive Certificate</p>
            <p>Confirm your donation, and within minutes your tree is planted and <DigitalCertificate>certificate</DigitalCertificate> is ready!</p>
          </div>
          
          <div>
            <p className="font-medium text-pink-600 dark:text-pink-400">Step 5: Grow Your Forest</p>
            <p>Come back daily to water your trees and watch your forest grow.</p>
          </div>
        </div>
        
        <p className="mt-3 text-gray-500 dark:text-gray-400">
          New to crypto? Don't worry - our app walks you through everything!
        </p>
      </>
    )
  },

  // 9. TECHNICAL: Why blockchain?
  {
    iconName: 'secure',
    question: 'Why does LumaRoots use blockchain?',
    answer: (
      <>
        <p className="mb-3">
          We use <Blockchain /> (specifically <MantleNetwork />) for two simple reasons:
        </p>
        
        <div className="space-y-3">
          <div>
            <p className="font-medium text-green-600 dark:text-green-400">1. Proof That Can't Be Faked</p>
            <p>
              Your tree certificate is stored permanently on <Blockchain>blockchain</Blockchain>. 
              Unlike email receipts that can be lost or faked, this proof exists forever and anyone can verify it.
            </p>
          </div>
          
          <div>
            <p className="font-medium text-blue-600 dark:text-blue-400">2. Almost Zero Fees</p>
            <p>
              Traditional payment processors take 3-5% of your donation. On <MantleNetwork>Mantle</MantleNetwork>, 
              fees are less than $0.01, so nearly 100% of your money goes to actual tree planting.
            </p>
          </div>
        </div>
        
        <p className="mt-3 text-gray-500 dark:text-gray-400">
          Think of <Blockchain>blockchain</Blockchain> as a shared record book that no one can erase or manipulate. 
          Your contribution is written there permanently.
        </p>
        
        <p className="mt-2 text-green-600/80 dark:text-green-400/80 text-sm">
          You don't need to understand how it works - just know your donation is secure and transparent!
        </p>
      </>
    )
  },

  // 10. TRUST: Security
  {
    iconName: 'trophy',
    question: 'Is LumaRoots safe and trustworthy?',
    answer: (
      <>
        <p className="mb-3 font-medium text-green-600 dark:text-green-400">Yes! Here's why you can trust LumaRoots:</p>
        
        <div className="space-y-2">
          <p>✅ <span className="font-medium">Verified Partner</span> - Tree-Nation is trusted by 9,000+ companies including Samsung and L'Oréal.</p>
          <p>✅ <span className="font-medium">Transparent Transactions</span> - Every donation is recorded on public <Blockchain>blockchain</Blockchain> - anyone can audit.</p>
          <p>✅ <span className="font-medium">Secure Login</span> - We use Privy for authentication - industry-standard security.</p>
          <p>✅ <span className="font-medium">Real Proof</span> - Each tree has a unique ID verifiable on tree-nation.com.</p>
          <p>✅ <span className="font-medium">No Hidden Fees</span> - What you see is what you pay. Transaction fees are under $0.01.</p>
        </div>
        
        <p className="mt-3 text-gray-500 dark:text-gray-400 text-sm">
          We're also participants in the <MantleNetwork /> ecosystem, backed by one of the largest <Blockchain>blockchain</Blockchain> communities.
        </p>
      </>
    )
  }
];

// Single FAQ Item Component
function FAQItem({ item, index }: { item: FAQItemData; index: number }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.05 }}
      viewport={{ once: true }}
      className="border border-gray-200 dark:border-white/10 rounded-xl overflow-hidden bg-gray-50 dark:bg-white/5 backdrop-blur-sm"
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-gray-100 dark:hover:bg-white/5 transition-colors"
      >
        <div className="flex items-center gap-3">
          <span className="text-xl">{iconMap[item.iconName]}</span>
          <span className="font-medium text-gray-900 dark:text-white/90">{item.question}</span>
        </div>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown className="w-5 h-5 text-gray-500 dark:text-white/60" />
        </motion.div>
      </button>
      
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-5 pt-2 pb-5 text-gray-600 dark:text-white/70 text-sm leading-relaxed">
              {item.answer}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// Main FAQ Section Component
export function FAQSection() {
  return (
    <section id="faq-section" className="py-20 scroll-mt-20">
      <div className="max-w-4xl mx-auto px-4">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-gray-900 dark:text-white">
            Frequently Asked Questions
          </h2>
          <p className="text-gray-600 dark:text-white/60 max-w-2xl mx-auto">
            New to tree planting or blockchain? No worries! We've answered the most common questions.
            <br />
            <span className="text-green-600 dark:text-green-400/80 text-sm">
              💡 Tip: Click on highlighted terms to learn what they mean.
            </span>
          </p>
        </motion.div>

        {/* FAQ Grid */}
        <div className="space-y-3">
          {faqItemsWithGlossary.map((item, index) => (
            <FAQItem key={index} item={item} index={index} />
          ))}
        </div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          viewport={{ once: true }}
          className="mt-12 text-center"
        >
          <p className="text-gray-600 dark:text-white/60 mb-4">
            Still have questions? We're here to help!
          </p>
          <a 
            href="mailto:hello@lumaroots.com"
            className="inline-flex items-center gap-2 text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 transition-colors"
          >
            <span>📧</span>
            <span>Contact us at hello@lumaroots.com</span>
          </a>
        </motion.div>
      </div>
    </section>
  );
}

export default FAQSection;
