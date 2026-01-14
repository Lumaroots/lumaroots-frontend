/**
 * FAQ Modal Component
 * Displays FAQ in a modal/drawer accessible from header
 */

import { useState } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getAllFAQ, type FAQIconName } from '@/config/faq';
import { 
  HelpIcon, TreeIcon, CoinIcon, GameIcon, LightningIcon, 
  GiftIcon, WalletFoxIcon, WaterDropIcon, TrophyIcon, BookIcon 
} from '@/components/ui/Icons';

// Map icon names to components
function FAQIcon({ name, size = 20 }: { name: FAQIconName; size?: number }) {
  const iconClass = "text-green-600";
  switch (name) {
    case 'help': return <HelpIcon size={size} className={iconClass} />;
    case 'tree': return <TreeIcon size={size} className={iconClass} />;
    case 'coin': return <CoinIcon size={size} className={iconClass} />;
    case 'game': return <GameIcon size={size} className={iconClass} />;
    case 'lightning': return <LightningIcon size={size} className={iconClass} />;
    case 'gift': return <GiftIcon size={size} className={iconClass} />;
    case 'wallet': return <WalletFoxIcon size={size} className={iconClass} />;
    case 'water': return <WaterDropIcon size={size} className={iconClass} />;
    case 'trophy': return <TrophyIcon size={size} className={iconClass} />;
    default: return <HelpIcon size={size} className={iconClass} />;
  }
}

interface FAQModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function FAQModal({ isOpen, onClose }: FAQModalProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const faqItems = getAllFAQ();

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-99999"
        onClick={onClose}
      />
      
      {/* Modal - Centered */}
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-99999 w-full max-w-lg px-4">
        <div className="w-full max-h-[80vh] bg-white dark:bg-gray-900 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <BookIcon size={24} /> Help & FAQ
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {faqItems.map((item, index) => (
              <div 
                key={index}
                className="bg-gray-50 dark:bg-gray-800 rounded-xl overflow-hidden"
              >
                <button
                  onClick={() => setOpenIndex(openIndex === index ? null : index)}
                  className="w-full flex items-center justify-between p-4 text-left"
                >
                  <span className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                    <FAQIcon name={item.iconName} />
                    <span>{item.question}</span>
                  </span>
                  <span className={cn(
                    "text-xl text-green-600 transition-transform",
                    openIndex === index && "rotate-45"
                  )}>
                    +
                  </span>
                </button>
                
                {openIndex === index && (
                  <div className="px-4 pb-4 text-gray-600 dark:text-gray-300 text-sm whitespace-pre-line">
                    {item.answer}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
            <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
              Need more help? Join our{' '}
              <a href="#" className="text-green-600 hover:underline">Discord</a>
              {' '}or contact{' '}
              <a href="#" className="text-green-600 hover:underline">support</a>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

export default FAQModal;
