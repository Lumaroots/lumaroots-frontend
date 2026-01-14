import { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';

interface GlossaryTermProps {
  term: string;
  explanation: string;
  learnMoreUrl?: string;
  children?: React.ReactNode;
}

export const GLOSSARY = {
  blockchain: {
    term: 'blockchain',
    explanation: 'A secure, transparent digital ledger that records transactions permanently. Think of it as a shared database that no single person controls, making it trustworthy and tamper-proof.',
    learnMoreUrl: 'https://ethereum.org/en/what-is-ethereum/',
  },
  nft: {
    term: 'NFT',
    explanation: 'NFT (Non-Fungible Token) is a unique digital certificate that proves you own something. Like a digital deed or certificate of authenticity that cannot be copied or faked.',
    learnMoreUrl: 'https://ethereum.org/en/nft/',
  },
  nftCertificates: {
    term: 'NFT certificates',
    explanation: 'Digital certificates stored on blockchain that prove your tree planting contribution. Each certificate is unique, permanent, and can be shared or displayed as proof of your environmental impact.',
    learnMoreUrl: 'https://ethereum.org/en/nft/',
  },
  wallet: {
    term: 'wallet',
    explanation: 'A digital wallet is like a secure app that stores your digital assets and allows you to interact with blockchain. You can sign in with email or social accounts - no crypto experience needed!',
    learnMoreUrl: 'https://ethereum.org/en/wallets/',
  },
  mantle: {
    term: 'Mantle Network',
    explanation: 'Mantle is an eco-friendly blockchain network that uses minimal energy. It is fast, affordable, and perfect for environmental projects like tree planting.',
    learnMoreUrl: 'https://www.mantle.xyz/',
  },
  mnt: {
    term: 'MNT',
    explanation: 'MNT is the digital currency used on Mantle Network. Think of it like digital cash specifically for the Mantle ecosystem. You use MNT to pay for tree planting and small transaction fees.',
    learnMoreUrl: 'https://www.mantle.xyz/',
  },
  token: {
    term: 'token',
    explanation: 'A digital asset or reward on the blockchain. In LumaRoots, tokens represent your contribution to reforestation and can unlock special features.',
    learnMoreUrl: 'https://ethereum.org/en/developers/docs/standards/tokens/',
  },
  cryptocurrency: {
    term: 'cryptocurrency',
    explanation: 'Digital money that exists online, secured by advanced math (cryptography). Unlike traditional money, it works without banks and can be sent anywhere in the world instantly.',
    learnMoreUrl: 'https://ethereum.org/en/what-is-ethereum/',
  },
  cryptoExchange: {
    term: 'crypto exchange',
    explanation: 'A website or app where you can buy, sell, or trade cryptocurrency - similar to how a currency exchange works for traditional money. Popular examples include Coinbase, Binance, and Bybit.',
    learnMoreUrl: 'https://ethereum.org/en/get-eth/',
  },
  co2: {
    term: 'CO₂ offset',
    explanation: 'The amount of carbon dioxide that trees absorb from the atmosphere. By planting trees, you help offset carbon emissions and fight climate change.',
    learnMoreUrl: 'https://www.nature.org/en-us/get-involved/how-to-help/carbon-footprint-calculator/',
  },
  bcorp: {
    term: 'B-Corp',
    explanation: 'B-Corp (Benefit Corporation) is a certification for companies that meet high standards of social and environmental responsibility. It means the company is verified to be doing good for people and the planet.',
    learnMoreUrl: 'https://www.bcorporation.net/',
  },
  web3: {
    term: 'Web3',
    explanation: 'The next generation of the internet where users have more control over their data and digital assets. Instead of big companies owning everything, you own your digital items directly.',
    learnMoreUrl: 'https://ethereum.org/en/web3/',
  },
  digitalCertificate: {
    term: 'digital certificate',
    explanation: 'An electronic document that proves something is authentic and belongs to you. In LumaRoots, your tree certificate is stored on blockchain so it can never be lost, deleted, or faked.',
    learnMoreUrl: 'https://ethereum.org/en/nft/',
  },
} as const;

type TooltipPosition = {
  top: number;
  left: number;
  transformX: string;
  arrowLeft: string;
  showAbove: boolean;
};

export function GlossaryTerm({ term, explanation, learnMoreUrl, children }: GlossaryTermProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState<TooltipPosition | null>(null);
  const termRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  const calculatePosition = useCallback(() => {
    if (!termRef.current) return;
    
    const rect = termRef.current.getBoundingClientRect();
    const tooltipWidth = Math.min(320, window.innerWidth - 32);
    const tooltipHeight = 200;
    
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const showAbove = spaceBelow < tooltipHeight && spaceAbove > tooltipHeight;
    
    const top = showAbove ? rect.top - 12 : rect.bottom + 12;
    
    const termCenter = rect.left + rect.width / 2;
    let left = termCenter;
    let transformX = '-50%';
    let arrowLeft = '50%';
    
    if (termCenter - tooltipWidth / 2 < 16) {
      left = 16;
      transformX = '0';
      arrowLeft = Math.max(24, termCenter - 16) + 'px';
    } else if (termCenter + tooltipWidth / 2 > window.innerWidth - 16) {
      left = window.innerWidth - 16;
      transformX = '-100%';
      arrowLeft = (tooltipWidth - Math.max(24, window.innerWidth - termCenter - 16)) + 'px';
    }
    
    setPosition({ top, left, transformX, arrowLeft, showAbove });
  }, []);

  const handleToggle = () => {
    if (isOpen) {
      setIsOpen(false);
    } else {
      calculatePosition();
      setIsOpen(true);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleUpdate = () => calculatePosition();
    window.addEventListener('resize', handleUpdate);
    window.addEventListener('scroll', handleUpdate, true);
    return () => {
      window.removeEventListener('resize', handleUpdate);
      window.removeEventListener('scroll', handleUpdate, true);
    };
  }, [isOpen, calculatePosition]);

  useEffect(() => {
    if (!isOpen) return;
    function handleClickOutside(event: MouseEvent) {
      if (tooltipRef.current && termRef.current &&
          !tooltipRef.current.contains(event.target as Node) &&
          !termRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setIsOpen(false);
    }
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen]);

  const renderTooltip = () => {
    if (!isOpen || !position) return null;

    const tooltip = (
      <div
        ref={tooltipRef}
        role="tooltip"
        style={{
          position: 'fixed',
          top: position.showAbove ? 'auto' : position.top,
          bottom: position.showAbove ? (window.innerHeight - position.top) + 'px' : 'auto',
          left: position.left,
          transform: 'translateX(' + position.transformX + ')',
          zIndex: 99999,
        }}
        className="w-[calc(100vw-32px)] max-w-80 p-4 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 animate-in fade-in-0 zoom-in-95 duration-200"
      >
        <div 
          style={{ left: position.arrowLeft }}
          className={'absolute w-3 h-3 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 rotate-45 -translate-x-1/2 ' + (position.showAbove ? 'bottom-0 translate-y-1/2 border-r border-b' : 'top-0 -translate-y-1/2 border-l border-t')}
        />
        <div className="relative">
          <button
            onClick={() => setIsOpen(false)}
            className="absolute -top-1 -right-1 w-6 h-6 flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
            aria-label="Close tooltip"
          >
            ✕
          </button>
          <div className="flex items-center gap-2 mb-2 pr-6">
            <span className="text-lg">💡</span>
            <span className="font-semibold text-gray-900 dark:text-white text-sm">
              What is {term}?
            </span>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed mb-3">
            {explanation}
          </p>
          {learnMoreUrl && (
            <a
              href={learnMoreUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 font-medium transition-colors"
              onClick={(e) => e.stopPropagation()}
            >
              Learn More ↗
            </a>
          )}
        </div>
      </div>
    );

    return createPortal(tooltip, document.body);
  };

  return (
    <>
      <span
        ref={termRef}
        onClick={handleToggle}
        onKeyDown={(e) => e.key === 'Enter' && handleToggle()}
        tabIndex={0}
        role="button"
        aria-expanded={isOpen}
        className="border-b-2 border-dotted border-current opacity-80 hover:opacity-100 transition-opacity cursor-pointer focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 rounded-sm"
      >
        {children || term}
      </span>
      {renderTooltip()}
    </>
  );
}

export function Blockchain({ children }: { children?: React.ReactNode }) {
  return (
    <GlossaryTerm term={GLOSSARY.blockchain.term} explanation={GLOSSARY.blockchain.explanation} learnMoreUrl={GLOSSARY.blockchain.learnMoreUrl}>
      {children || 'blockchain'}
    </GlossaryTerm>
  );
}

export function NFTCertificates({ children }: { children?: React.ReactNode }) {
  return (
    <GlossaryTerm term={GLOSSARY.nftCertificates.term} explanation={GLOSSARY.nftCertificates.explanation} learnMoreUrl={GLOSSARY.nftCertificates.learnMoreUrl}>
      {children || 'NFT certificates'}
    </GlossaryTerm>
  );
}

export function Wallet({ children }: { children?: React.ReactNode }) {
  return (
    <GlossaryTerm term={GLOSSARY.wallet.term} explanation={GLOSSARY.wallet.explanation} learnMoreUrl={GLOSSARY.wallet.learnMoreUrl}>
      {children || 'wallet'}
    </GlossaryTerm>
  );
}

export function MantleNetwork({ children }: { children?: React.ReactNode }) {
  return (
    <GlossaryTerm term={GLOSSARY.mantle.term} explanation={GLOSSARY.mantle.explanation} learnMoreUrl={GLOSSARY.mantle.learnMoreUrl}>
      {children || 'Mantle Network'}
    </GlossaryTerm>
  );
}

export function Token({ children }: { children?: React.ReactNode }) {
  return (
    <GlossaryTerm term={GLOSSARY.token.term} explanation={GLOSSARY.token.explanation} learnMoreUrl={GLOSSARY.token.learnMoreUrl}>
      {children || 'token'}
    </GlossaryTerm>
  );
}

export function CO2Offset({ children }: { children?: React.ReactNode }) {
  return (
    <GlossaryTerm term={GLOSSARY.co2.term} explanation={GLOSSARY.co2.explanation} learnMoreUrl={GLOSSARY.co2.learnMoreUrl}>
      {children || 'CO₂ offset'}
    </GlossaryTerm>
  );
}

export function MNT({ children }: { children?: React.ReactNode }) {
  return (
    <GlossaryTerm term={GLOSSARY.mnt.term} explanation={GLOSSARY.mnt.explanation} learnMoreUrl={GLOSSARY.mnt.learnMoreUrl}>
      {children || 'MNT'}
    </GlossaryTerm>
  );
}

export function Cryptocurrency({ children }: { children?: React.ReactNode }) {
  return (
    <GlossaryTerm term={GLOSSARY.cryptocurrency.term} explanation={GLOSSARY.cryptocurrency.explanation} learnMoreUrl={GLOSSARY.cryptocurrency.learnMoreUrl}>
      {children || 'cryptocurrency'}
    </GlossaryTerm>
  );
}

export function CryptoExchange({ children }: { children?: React.ReactNode }) {
  return (
    <GlossaryTerm term={GLOSSARY.cryptoExchange.term} explanation={GLOSSARY.cryptoExchange.explanation} learnMoreUrl={GLOSSARY.cryptoExchange.learnMoreUrl}>
      {children || 'crypto exchanges'}
    </GlossaryTerm>
  );
}

export function BCorp({ children }: { children?: React.ReactNode }) {
  return (
    <GlossaryTerm term={GLOSSARY.bcorp.term} explanation={GLOSSARY.bcorp.explanation} learnMoreUrl={GLOSSARY.bcorp.learnMoreUrl}>
      {children || 'B-Corp'}
    </GlossaryTerm>
  );
}

export function Web3({ children }: { children?: React.ReactNode }) {
  return (
    <GlossaryTerm term={GLOSSARY.web3.term} explanation={GLOSSARY.web3.explanation} learnMoreUrl={GLOSSARY.web3.learnMoreUrl}>
      {children || 'Web3'}
    </GlossaryTerm>
  );
}

export function DigitalCertificate({ children }: { children?: React.ReactNode }) {
  return (
    <GlossaryTerm term={GLOSSARY.digitalCertificate.term} explanation={GLOSSARY.digitalCertificate.explanation} learnMoreUrl={GLOSSARY.digitalCertificate.learnMoreUrl}>
      {children || 'digital certificate'}
    </GlossaryTerm>
  );
}
