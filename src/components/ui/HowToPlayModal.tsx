import { 
  StarIcon, HeartIcon, FlameIcon, TrophyIcon,
  WaterDropIcon, GameIcon, GiftIcon, ChartIcon,
  TreeIcon, CloseIcon, HelpIcon
} from './Icons';

interface HowToPlayModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HowToPlayModal({ isOpen, onClose }: HowToPlayModalProps) {
  if (!isOpen) return null;
  
  const guides = [
    {
      icon: <StarIcon size={24} className="text-yellow-500" />,
      title: "ROOTS Points",
      description: "In-game currency earned by watering your trees daily. Use points to buy virtual trees in the shop. More trees = more points per water!"
    },
    {
      icon: <HeartIcon size={24} className="text-pink-500" />,
      title: "Virtual Trees",
      description: "Free trees you can claim once per wallet. Water them daily to earn ROOTS points and watch them grow through 5 stages!"
    },
    {
      icon: <GiftIcon size={24} className="text-purple-500" />,
      title: "Premium Virtual Trees",
      description: "Special virtual trees bought with MNT tokens. They give bonus points when watering and have unique appearances!"
    },
    {
      icon: <TreeIcon size={24} className="text-green-500" />,
      title: "Real Trees",
      description: "Actual trees planted in real forests around the world! Each purchase plants a real tree and you receive an NFT certificate as proof."
    },
    {
      icon: <WaterDropIcon size={24} className="text-blue-500" />,
      title: "Daily Watering",
      description: "Water your forest once every 24 hours to earn ROOTS points. Each tree adds +10 points per water. Don't forget to water daily!"
    },
    {
      icon: <FlameIcon size={24} className="text-orange-500" />,
      title: "Streak Bonus",
      description: "Water consecutively to build your streak! Higher streaks mean bonus multipliers on your ROOTS earnings. Miss a day and it resets!"
    },
    {
      icon: <ChartIcon size={24} className="text-indigo-500" />,
      title: "Leveling Up",
      description: "Gain experience by planting trees and watering. Higher levels unlock achievements and show your dedication to the environment!"
    },
    {
      icon: <TrophyIcon size={24} className="text-amber-500" />,
      title: "NFT Certificates",
      description: "When you plant real trees, you receive unique NFT certificates. These are on-chain proof of your environmental impact!"
    }
  ];
  
  return (
    <div 
      className="fixed top-0 left-0 right-0 bottom-0 w-full h-full bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-10000"
      onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-lg w-full max-h-[80vh] flex flex-col animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-linear-to-r from-green-500 to-emerald-600 p-5 text-white relative shrink-0 rounded-t-2xl">
          <button 
            onClick={onClose}
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
          >
            <CloseIcon size={16} />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
              <HelpIcon size={28} />
            </div>
            <div>
              <h2 className="text-xl font-bold">How to Play</h2>
              <p className="text-green-100 text-sm">Learn the LumaRoots gamification system</p>
            </div>
          </div>
        </div>
        
        {/* Content - Scrollable */}
        <div className="p-4 overflow-y-auto flex-1 space-y-3">
          {guides.map((guide, index) => (
            <div 
              key={index}
              className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4 border border-gray-200 dark:border-gray-600"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-white dark:bg-gray-800 flex items-center justify-center shrink-0 shadow-sm">
                  {guide.icon}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-1">{guide.title}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{guide.description}</p>
                </div>
              </div>
            </div>
          ))}
          
          {/* Quick Tips */}
          <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4 border border-green-200 dark:border-green-800 mt-4">
            <h3 className="font-semibold text-green-700 dark:text-green-400 mb-2 flex items-center gap-2">
              <GameIcon size={18} /> Quick Tips
            </h3>
            <ul className="text-sm text-green-600 dark:text-green-300 space-y-1">
              <li>• Claim your free tree to get started</li>
              <li>• Water daily to maintain your streak</li>
              <li>• Save points to buy more virtual trees</li>
              <li>• Plant real trees to make real impact!</li>
            </ul>
          </div>
        </div>
        
        {/* Footer - Fixed at bottom */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-700 shrink-0">
          <button
            onClick={onClose}
            className="w-full py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-semibold transition-colors"
          >
            Got it!
          </button>
        </div>
      </div>
    </div>
  );
}
