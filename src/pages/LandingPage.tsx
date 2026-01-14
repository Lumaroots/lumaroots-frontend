import { useState, useEffect, lazy, Suspense, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useInView, animate } from 'motion/react';
import { useTheme } from '@/hooks/useTheme';
import { fadeInUp, staggerContainer, scaleIn } from '@/lib/animations';
import { OrbitalFeatures, FAQSection, ForestGrowthPreview } from '@/components/landing';
import { 
  Blockchain, 
  NFTCertificates,
  Wallet,
  TreeIcon,
  SunIcon,
  MoonIcon,
  GlobeIcon,
  SeedlingIcon,
  TrophyIcon,
  LightningIcon,
  SecureIcon,
  CheckIcon,
  LeafIcon,
  SparkleIcon,
} from '@/components/ui';

// Import partner logos
import TreeNationLogo from '@/assets/tree-nation-logo.svg';
import MantleLogo from '@/assets/logo-mantle-network.svg';
import MantleMntLogo from '@/assets/mantle-mnt-logo.svg';
import PrivyLogoBlack from '@/assets/PRivy_ProtectedLockup_Black.svg';
import PrivyLogoWhite from '@/assets/Privy_ProtectedLockup_White.svg';
import ChainlinkLogo from '@/assets/Chainlink-Logo-Blue.svg';

// Animated Counter Component - fast counting up
function AnimatedCounter({ value, suffix = '', duration = 1.5 }: { value: number; suffix?: string; duration?: number }) {
  const [displayValue, setDisplayValue] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });
  
  useEffect(() => {
    if (isInView && value > 0) {
      const controls = animate(0, value, {
        duration,
        ease: "easeOut",
        onUpdate: (latest) => {
          setDisplayValue(Math.floor(latest));
        },
      });
      return () => controls.stop();
    }
  }, [isInView, value, duration]);
  
  return <span ref={ref}>{displayValue}{suffix}</span>;
}

// Lazy load heavy components - load on demand
const HeroForest3D = lazy(() => import('@/components/landing/HeroForest3D'));
const WorldMap = lazy(() => import('@/components/landing/WorldMap').then(m => ({ default: m.WorldMap })));

// Get backend URL
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8200';

// Cache keys and expiry time (24 hours)
const CACHE_KEYS = {
  PROJECTS: 'rootsmantle_projects',
  SPECIES_COUNT: 'rootsmantle_species_count',
  TIMESTAMP: 'rootsmantle_cache_timestamp',
};
const CACHE_EXPIRY_MS = 24 * 60 * 60 * 1000; // 24 hours

interface Project {
  id: number;
  name: string;
  location: string;
  lat: number;
  long: number;
  species_price_from: number;
}

interface TreeSpecies {
  id: number;
  name: string;
  stock: number;
}

// Helper functions for localStorage cache
const getCachedData = <T,>(key: string): T | null => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Error reading from cache:', error);
    return null;
  }
};

const setCachedData = <T,>(key: string, data: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error('Error writing to cache:', error);
  }
};

const isCacheValid = (): boolean => {
  const timestamp = getCachedData<number>(CACHE_KEYS.TIMESTAMP);
  if (!timestamp) return false;
  return Date.now() - timestamp < CACHE_EXPIRY_MS;
};

export function LandingPage() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [totalSpecies, setTotalSpecies] = useState(0);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [activeSection, setActiveSection] = useState<string>('');
  
  // Refs for sections (kept for potential future use)
  const heroRef = useRef<HTMLElement>(null);
  const howItWorksRef = useRef<HTMLElement>(null);

  // Simple scroll handler for navbar
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Track active section for navigation highlighting
  useEffect(() => {
    const sections = ['features', 'how-it-works', 'impact', 'faq'];
    
    const observerOptions = {
      root: null,
      rootMargin: '-20% 0px -60% 0px', // Trigger when section is in the middle of viewport
      threshold: 0
    };

    const observerCallback: IntersectionObserverCallback = (entries) => {
      // Get all currently intersecting sections
      const visibleSections: string[] = [];
      
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          visibleSections.push(entry.target.id);
        }
      });

      // If any section is visible, set the first one as active
      if (visibleSections.length > 0) {
        // Prioritize based on section order
        const orderedSections = ['features', 'how-it-works', 'impact', 'faq'];
        for (const section of orderedSections) {
          if (visibleSections.includes(section)) {
            setActiveSection(section);
            return;
          }
        }
      }
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);

    sections.forEach((sectionId) => {
      const element = document.getElementById(sectionId);
      if (element) {
        observer.observe(element);
      }
    });

    // Also check scroll position to reset when at top (Hero section)
    const handleScrollReset = () => {
      // If scrolled to very top, clear active section
      if (window.scrollY < 200) {
        setActiveSection('');
      }
    };

    window.addEventListener('scroll', handleScrollReset);

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScrollReset);
    };
  }, []);

  // Fetch projects and calculate stats with caching
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoadingStats(true);
        
        // Check if we have valid cached data
        if (isCacheValid()) {
          const cachedProjects = getCachedData<Project[]>(CACHE_KEYS.PROJECTS);
          const cachedSpeciesCount = getCachedData<number>(CACHE_KEYS.SPECIES_COUNT);
          
          if (cachedProjects && cachedSpeciesCount !== null) {
            setProjects(cachedProjects);
            setTotalSpecies(cachedSpeciesCount);
            setIsLoadingStats(false);
            return;
          }
        }
        
        // Fetch fresh data from API
        const projectsRes = await fetch(`${BACKEND_URL}/api/tree-nation/projects`);
        const projectsData = await projectsRes.json();
        
        if (projectsData.success && projectsData.data?.projects) {
          const projectsList = projectsData.data.projects;
          setProjects(projectsList);
          
          // Cache projects immediately
          setCachedData(CACHE_KEYS.PROJECTS, projectsList);
          
          // Fetch species for all projects to count unique species
          const speciesSet = new Set<number>();
          
          for (const project of projectsList.slice(0, 10)) { // Limit to first 10 projects to avoid too many requests
            try {
              const speciesRes = await fetch(`${BACKEND_URL}/api/tree-nation/species/project/${project.id}`);
              const speciesData = await speciesRes.json();
              
              if (speciesData.success && speciesData.data?.species) {
                speciesData.data.species.forEach((s: TreeSpecies) => {
                  if (s.stock > 0) {
                    speciesSet.add(s.id);
                  }
                });
              }
            } catch (err) {
              console.error('Error fetching species for project:', project.id, err);
            }
          }
          
          const speciesCount = speciesSet.size;
          setTotalSpecies(speciesCount);
          
          // Cache species count and timestamp
          setCachedData(CACHE_KEYS.SPECIES_COUNT, speciesCount);
          setCachedData(CACHE_KEYS.TIMESTAMP, Date.now());
        }
      } catch (error) {
        console.error('Error fetching data:', error);
        
        // Try to use cached data even if expired as fallback
        const cachedProjects = getCachedData<Project[]>(CACHE_KEYS.PROJECTS);
        const cachedSpeciesCount = getCachedData<number>(CACHE_KEYS.SPECIES_COUNT);
        
        if (cachedProjects && cachedSpeciesCount !== null) {
          setProjects(cachedProjects);
          setTotalSpecies(cachedSpeciesCount);
        }
      } finally {
        setIsLoadingStats(false);
      }
    };
    
    fetchData();
  }, []);

  return (
    <div className="min-h-screen bg-linear-to-b from-green-50 via-emerald-50 to-teal-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      {/* Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-9999 transition-all duration-300 ${
        scrolled 
          ? 'bg-white/90 dark:bg-gray-900/90 backdrop-blur-lg shadow-lg' 
          : 'bg-transparent'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <TreeIcon size={32} />
              <span className="font-bold text-xl text-gray-900 dark:text-white">LumaRoots</span>
            </div>
            <div className="hidden md:flex items-center gap-8">
              <a 
                href="#features" 
                className={`transition-colors ${
                  activeSection === 'features' 
                    ? 'text-green-600 dark:text-green-400 font-semibold' 
                    : 'text-gray-700 dark:text-gray-300 hover:text-green-600 dark:hover:text-green-400'
                }`}
              >
                Why LumaRoots
              </a>
              <a 
                href="#how-it-works" 
                className={`transition-colors ${
                  activeSection === 'how-it-works' 
                    ? 'text-green-600 dark:text-green-400 font-semibold' 
                    : 'text-gray-700 dark:text-gray-300 hover:text-green-600 dark:hover:text-green-400'
                }`}
              >
                How it Works
              </a>
              <a 
                href="#impact" 
                className={`transition-colors ${
                  activeSection === 'impact' 
                    ? 'text-green-600 dark:text-green-400 font-semibold' 
                    : 'text-gray-700 dark:text-gray-300 hover:text-green-600 dark:hover:text-green-400'
                }`}
              >
                Impact
              </a>
              <a 
                href="#faq" 
                className={`transition-colors ${
                  activeSection === 'faq' 
                    ? 'text-green-600 dark:text-green-400 font-semibold' 
                    : 'text-gray-700 dark:text-gray-300 hover:text-green-600 dark:hover:text-green-400'
                }`}
              >
                FAQ
              </a>
              
              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="p-2 rounded-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                {theme === 'dark' ? <SunIcon size={20} /> : <MoonIcon size={20} />}
              </button>
              
              <button
                onClick={() => navigate('/app')}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-full font-semibold transition-all hover:shadow-lg"
              >
                Start Planting 🌱
              </button>
            </div>
            
            {/* Mobile Theme Toggle */}
            <div className="md:hidden flex items-center gap-2">
              <button
                onClick={toggleTheme}
                className="p-2 rounded-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              >
                {theme === 'dark' ? <SunIcon size={20} /> : <MoonIcon size={20} />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section - Full Screen */}
      <section ref={heroRef} className="relative h-screen min-h-[700px] overflow-hidden flex flex-col">
        {/* 3D Forest Background */}
        <div className="absolute inset-0 z-0">
          <Suspense fallback={
            <div className="w-full h-full bg-linear-to-b from-green-100 to-green-200 dark:from-gray-800 dark:to-gray-900 flex items-center justify-center">
              <div className="animate-bounce"><TreeIcon size={64} /></div>
            </div>
          }>
            <HeroForest3D />
          </Suspense>
          {/* Dark overlay for better text readability - disabled for light mode */}
          <div className="absolute inset-0 bg-transparent dark:bg-black/40 pointer-events-none" />
        </div>

        {/* Main Content */}
        <motion.div 
          className="flex-1 flex items-center justify-center px-4 pt-16"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          <div className="max-w-6xl mx-auto text-center relative z-10">
            {/* Floating Badge */}
            <motion.div 
              variants={fadeInUp}
              className="inline-flex items-center gap-2 bg-green-100/90 dark:bg-green-900/80 text-green-700 dark:text-green-300 px-4 py-2 rounded-full text-sm font-semibold mb-6 backdrop-blur-sm border border-green-200/50 dark:border-green-700/50"
              animate={{ 
                y: [0, -8, 0],
                boxShadow: [
                  '0 0 20px rgba(34, 197, 94, 0.2)',
                  '0 0 30px rgba(34, 197, 94, 0.4)',
                  '0 0 20px rgba(34, 197, 94, 0.2)',
                ]
              }}
              transition={{ 
                duration: 3, 
                repeat: Infinity, 
                ease: "easeInOut" 
              }}
            >
              <img src={MantleMntLogo} alt="Mantle" className="h-5 w-auto" /> Build on Mantle Network
            </motion.div>

            {/* Main Title with Stagger */}
            <motion.h1 
              variants={fadeInUp}
              className="text-4xl md:text-6xl lg:text-7xl font-bold text-gray-900 dark:text-white mb-6 drop-shadow-lg"
            >
              <motion.span
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.6 }}
                className="block"
              >
                Build Your Virtual Forest,
              </motion.span>
              {/* Gradient Shimmer Text */}
              <motion.span 
                className="relative inline-block"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.6 }}
              >
                <span className="bg-linear-to-r from-green-700 via-green-600 to-green-700 dark:from-green-400 dark:via-emerald-300 dark:to-green-400 bg-clip-text text-transparent bg-[length:200%_auto] animate-[shimmer_3s_linear_infinite]">
                  We Plant the Real Trees
                </span>
                {/* Glow effect behind text */}
                <span className="absolute inset-0 bg-linear-to-r from-green-700 via-green-600 to-green-700 bg-clip-text text-transparent blur-2xl opacity-50 -z-10">
                  We Plant the Real Trees
                </span>
              </motion.span>
            </motion.h1>

            {/* Description - with real impact message integrated */}
            <motion.p 
              variants={fadeInUp}
              className="text-lg md:text-xl text-gray-700 dark:text-gray-200 mb-8 max-w-3xl mx-auto drop-shadow-md bg-white/30 dark:bg-gray-900/30 backdrop-blur-sm rounded-xl p-4"
            >
              <span className="block text-green-700 dark:text-green-400 font-semibold mb-2">
                Every virtual tree you grow = 1 real tree planted on Earth
              </span>
              Join the fight against climate change. Plant real trees through <Blockchain />,
              earn <NFTCertificates />, and track your environmental impact.
            </motion.p>

            {/* CTA Buttons with Glow */}
            <motion.div 
              variants={fadeInUp}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center"
            >
              {/* Primary CTA - Glowing */}
              <motion.button
                onClick={() => navigate('/app')}
                className="relative bg-green-600 hover:bg-green-700 text-white px-8 py-4 rounded-full font-bold text-lg transition-all overflow-hidden group"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
                animate={{
                  boxShadow: [
                    '0 0 20px rgba(34, 197, 94, 0.4)',
                    '0 0 40px rgba(34, 197, 94, 0.6)',
                    '0 0 20px rgba(34, 197, 94, 0.4)',
                  ]
                }}
                transition={{
                  boxShadow: { duration: 2, repeat: Infinity, ease: "easeInOut" }
                }}
              >
                {/* Shimmer overlay */}
                <span className="absolute inset-0 bg-linear-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                <span className="relative z-10">Start Planting 🌱</span>
              </motion.button>

              {/* Secondary CTA */}
              <motion.a
                href="#how-it-works"
                className="relative z-1 border-2 border-green-600 dark:border-green-500 text-green-600 dark:text-green-400 bg-white/70 dark:bg-gray-900/70 hover:bg-green-50 dark:hover:bg-green-900/50 px-8 py-4 rounded-full font-bold text-lg transition-all backdrop-blur-sm overflow-hidden group"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
              >
                <span className="relative z-10">How It Works ↓</span>
              </motion.a>
            </motion.div>
          </div>
        </motion.div>

        {/* Scroll Indicator - Hidden on mobile */}
        <motion.div 
          className="hidden md:flex absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex-col items-center gap-2"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.5, duration: 0.6 }}
        >
          <span className="text-gray-500 dark:text-gray-400 text-sm font-medium">Scroll to explore</span>
          <motion.div
            className="w-6 h-10 border-2 border-gray-400 dark:border-gray-500 rounded-full flex justify-center p-1"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <motion.div
              className="w-1.5 h-1.5 bg-green-500 rounded-full"
              animate={{ y: [0, 16, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            />
          </motion.div>
        </motion.div>
      </section>

      {/* ===== SECTION 2: WHY LUMAROOTS (Value Proposition) ===== */}
      <OrbitalFeatures />

      {/* ===== SECTION 3: HOW IT WORKS ===== */}
      <section ref={howItWorksRef} id="how-it-works" className="min-h-screen pt-16 md:pt-8 pb-8 px-4 relative overflow-hidden flex items-center justify-center">
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-b from-white via-green-50/30 to-white dark:from-gray-900 dark:via-gray-800 dark:to-gray-900" />
        
        <div className="w-full max-w-6xl mx-auto relative z-10">
          {/* Header */}
          <motion.div 
            className="text-center mb-12 md:mb-20"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-4">
              How It Works
            </h2>
            <p className="text-lg md:text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Plant real trees in four easy steps
            </p>
          </motion.div>

          {/* Flowing Steps - SVG Path Design */}
          <div className="relative">
            {/* SVG Curved Connection Path */}
            <svg 
              className="hidden lg:block absolute inset-0 w-full h-full pointer-events-none" 
              viewBox="0 0 1200 300"
              preserveAspectRatio="xMidYMid meet"
            >
              <defs>
                <linearGradient id="pathGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#8b5cf6" />
                  <stop offset="33%" stopColor="#06b6d4" />
                  <stop offset="66%" stopColor="#22c55e" />
                  <stop offset="100%" stopColor="#f59e0b" />
                </linearGradient>
                {/* Glow filter for the dot */}
                <filter id="dotGlow" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                  <feMerge>
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
              </defs>
              {/* Curved path connecting all steps */}
              <motion.path
                d="M 150 150 C 300 80, 400 220, 500 150 C 600 80, 700 220, 800 150 C 900 80, 1000 220, 1050 150"
                fill="none"
                stroke="url(#pathGradient)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray="8 8"
                initial={{ pathLength: 0, opacity: 0 }}
                whileInView={{ pathLength: 1, opacity: 0.4 }}
                viewport={{ once: true }}
                transition={{ duration: 2, delay: 0.5 }}
              />
              {/* Animated green dot traveling along path - loops forever */}
              <circle r="8" fill="#22c55e" filter="url(#dotGlow)">
                <animateMotion
                  dur="4s"
                  repeatCount="indefinite"
                  path="M 150 150 C 300 80, 400 220, 500 150 C 600 80, 700 220, 800 150 C 900 80, 1000 220, 1050 150"
                />
              </circle>
              {/* Trail effect - smaller dots following */}
              <circle r="5" fill="#22c55e" opacity="0.6">
                <animateMotion
                  dur="4s"
                  repeatCount="indefinite"
                  begin="0.15s"
                  path="M 150 150 C 300 80, 400 220, 500 150 C 600 80, 700 220, 800 150 C 900 80, 1000 220, 1050 150"
                />
              </circle>
              <circle r="3" fill="#22c55e" opacity="0.3">
                <animateMotion
                  dur="4s"
                  repeatCount="indefinite"
                  begin="0.3s"
                  path="M 150 150 C 300 80, 400 220, 500 150 C 600 80, 700 220, 800 150 C 900 80, 1000 220, 1050 150"
                />
              </circle>
            </svg>

            {/* Steps */}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8 relative">
              {[
                { 
                  num: 1, 
                  icon: <LightningIcon size={40} />, 
                  title: 'Sign Up Free', 
                  desc: <>Create account with email, Google, or <Wallet /></>,
                  color: 'violet',
                  bgGradient: 'from-violet-500 to-purple-600',
                  glowColor: 'violet-500',
                  delay: 0
                },
                { 
                  num: 2, 
                  icon: <GlobeIcon size={40} />, 
                  title: 'Choose Project', 
                  desc: `Select from ${projects.length}+ verified reforestation projects`,
                  color: 'cyan',
                  bgGradient: 'from-cyan-500 to-blue-500',
                  glowColor: 'cyan-500',
                  delay: 0.2
                },
                { 
                  num: 3, 
                  icon: <TreeIcon size={40} />, 
                  title: 'Donate & Plant', 
                  desc: 'From €0.3 - Your donation plants real trees',
                  color: 'green',
                  bgGradient: 'from-green-500 to-emerald-500',
                  glowColor: 'green-500',
                  delay: 0.4
                },
                { 
                  num: 4, 
                  icon: <TrophyIcon size={40} />, 
                  title: 'Get Proof', 
                  desc: <>Receive <Blockchain>blockchain certificate</Blockchain> & track your impact</>,
                  color: 'amber',
                  bgGradient: 'from-amber-500 to-orange-500',
                  glowColor: 'amber-500',
                  delay: 0.6
                },
              ].map((step) => (
                <motion.div
                  key={step.num}
                  className="relative flex flex-col items-center group"
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: step.delay }}
                >
                  {/* Floating Icon Circle with Glow */}
                  <motion.div
                    className="relative cursor-pointer"
                    whileHover={{ scale: 1.1, y: -5 }}
                    transition={{ type: "spring", stiffness: 300 }}
                    onClick={() => step.num === 1 && navigate('/app')}
                  >
                    {/* Glow ring */}
                    <div className={`absolute inset-0 bg-gradient-to-br ${step.bgGradient} rounded-full blur-xl opacity-30 group-hover:opacity-60 transition-opacity duration-300 scale-150`} />
                    
                    {/* Outer ring - animated */}
                    <motion.div 
                      className={`absolute -inset-3 rounded-full border-2 border-dashed border-${step.color}-400/30 dark:border-${step.color}-400/20`}
                      animate={{ rotate: 360 }}
                      transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    />
                    
                    {/* Main circle */}
                    <div className={`relative w-24 h-24 md:w-28 md:h-28 rounded-full bg-gradient-to-br ${step.bgGradient} flex items-center justify-center shadow-2xl`}>
                      {/* Inner glow */}
                      <div className="absolute inset-2 rounded-full bg-white/20 backdrop-blur-sm" />
                      
                      {/* Icon */}
                      <span className="relative text-white drop-shadow-lg">
                        {step.icon}
                      </span>
                      
                      {/* Step number badge */}
                      <div className="absolute -top-1 -right-1 w-8 h-8 bg-white dark:bg-gray-900 rounded-full flex items-center justify-center shadow-lg border-2 border-current" style={{ borderColor: `var(--tw-gradient-from)` }}>
                        <span className={`text-sm font-bold bg-gradient-to-br ${step.bgGradient} bg-clip-text text-transparent`}>
                          {step.num}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                  
                  {/* Content below - clean and minimal */}
                  <motion.div 
                    className="mt-6 text-center"
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: step.delay + 0.3 }}
                  >
                    <h3 className={`text-xl font-bold text-gray-900 dark:text-white mb-2 group-hover:bg-gradient-to-r group-hover:${step.bgGradient} group-hover:bg-clip-text group-hover:text-transparent transition-all`}>
                      {step.title}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm max-w-[180px]">
                      {step.desc}
                    </p>
                  </motion.div>
                  
                  {/* Mobile arrow connector */}
                  {step.num < 4 && (
                    <motion.div 
                      className="lg:hidden mt-6 text-green-500"
                      animate={{ y: [0, 5, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    >
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M12 5v14M5 12l7 7 7-7" />
                      </svg>
                    </motion.div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>

          {/* CTA */}
          <motion.div 
            className="mt-20 text-center"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 1 }}
          >
            <button
              onClick={() => navigate('/app')}
              className="px-8 py-4 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-full transition-all hover:shadow-lg hover:shadow-green-600/30 hover:scale-105"
            >
              Start Your Journey
            </button>
          </motion.div>
        </div>
      </section>

      {/* ===== SECTION 4: GAMIFICATION (Forest Growth Preview) ===== */}
      <ForestGrowthPreview />

      {/* ===== SECTION 5: STATS / IMPACT ===== */}
      {/* Stats Section - Growing Together (this is now the Impact section) */}
      <section id="impact" className="pt-32 pb-24 relative overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 bg-linear-to-b from-green-50/80 via-white to-green-50/50 dark:from-gray-800 dark:via-gray-900 dark:to-gray-800" />
        
        {/* Animated background particles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 rounded-full bg-green-400/40 dark:bg-green-500/30"
              style={{
                left: `${10 + i * 12}%`,
                top: `${20 + (i % 4) * 20}%`,
              }}
              animate={{
                y: [0, -20, 0],
                opacity: [0.2, 0.6, 0.2],
              }}
              transition={{
                duration: 3 + i * 0.5,
                repeat: Infinity,
                delay: i * 0.3,
              }}
            />
          ))}
        </div>
        
        <motion.div 
          className="max-w-6xl mx-auto px-4 relative z-10"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          {/* Section Title */}
          <motion.div 
            className="text-center mb-8"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <span className="inline-block px-4 py-1.5 bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300 rounded-full text-sm font-semibold mb-4">
              Real Impact Numbers
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
              Growing Together, <span className="text-green-600 dark:text-green-400">Making Difference</span>
            </h2>
          </motion.div>

          {/* Orbital Stats Design - Desktop */}
          <div className="hidden md:flex relative items-center justify-center min-h-[550px]">
            
            {/* Orbital rings */}
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 600 600" preserveAspectRatio="xMidYMid meet">
              <defs>
                <linearGradient id="orbitGradient1" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#22c55e" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.1" />
                </linearGradient>
                <linearGradient id="orbitGradient2" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.1" />
                </linearGradient>
              </defs>
              
              {/* Outer orbit ring */}
              <motion.circle
                cx="300"
                cy="300"
                r="250"
                fill="none"
                stroke="url(#orbitGradient1)"
                strokeWidth="1"
                strokeDasharray="8 8"
                initial={{ rotate: 0 }}
                animate={{ rotate: 360 }}
                transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
                style={{ transformOrigin: "300px 300px" }}
              />
              
              {/* Inner orbit ring */}
              <motion.circle
                cx="300"
                cy="300"
                r="180"
                fill="none"
                stroke="url(#orbitGradient2)"
                strokeWidth="1"
                strokeDasharray="4 4"
                initial={{ rotate: 0 }}
                animate={{ rotate: -360 }}
                transition={{ duration: 45, repeat: Infinity, ease: "linear" }}
                style={{ transformOrigin: "300px 300px" }}
              />
            </svg>

            {/* Center Circle - Main Focus */}
            <motion.div
              className="absolute z-20"
              initial={{ scale: 0, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, type: "spring" }}
            >
              <a 
                href="https://tree-nation.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="relative block cursor-pointer group"
              >
                {/* Glow effect */}
                <div className="absolute inset-0 bg-green-500/30 rounded-full blur-3xl scale-150 group-hover:bg-green-500/40 transition-all" />
                
                {/* Main circle */}
                <div className="relative w-52 h-52 rounded-full bg-linear-to-br from-green-500 via-emerald-500 to-teal-500 flex items-center justify-center shadow-2xl group-hover:shadow-green-500/30 group-hover:scale-105 transition-all duration-300">
                  {/* Inner glow */}
                  <div className="absolute inset-2 rounded-full bg-linear-to-br from-green-400/50 to-transparent" />
                  
                  {/* Content */}
                  <div className="relative text-center text-white">
                    <motion.div
                      animate={{ scale: [1, 1.05, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <TreeIcon size={48} className="mx-auto mb-2" />
                    </motion.div>
                    <div className="text-sm font-medium opacity-90">Powered by</div>
                    <div className="text-lg font-bold">Tree-Nation</div>
                  </div>
                </div>
                
                {/* Rotating ring around center */}
                <motion.div
                  className="absolute inset-0 rounded-full border-2 border-dashed border-white/30"
                  style={{ scale: 1.2 }}
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                />
              </a>
            </motion.div>

            {/* Orbiting Stats - Animated rotating container */}
            <motion.div
              className="absolute inset-0"
              animate={{ rotate: 360 }}
              transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
              style={{ transformOrigin: "center center" }}
            >
            {[
              {
                value: isLoadingStats ? '...' : projects.length,
                suffix: '+',
                label: 'Active Projects',
                icon: <GlobeIcon size={24} />,
                color: 'from-violet-500 to-purple-600',
                textColor: 'text-violet-500 dark:text-violet-400',
                angle: 0,
                delay: 0,
              },
              {
                value: isLoadingStats ? '...' : totalSpecies,
                suffix: '+',
                label: 'Tree Species',
                icon: <LeafIcon size={24} />,
                color: 'from-emerald-500 to-green-600',
                textColor: 'text-emerald-500 dark:text-emerald-400',
                angle: 90,
                delay: 0.1,
              },
              {
                value: 100,
                suffix: '%',
                label: 'Transparent',
                icon: <SecureIcon size={24} />,
                color: 'from-cyan-500 to-teal-600',
                textColor: 'text-cyan-500 dark:text-cyan-400',
                angle: 180,
                delay: 0.2,
              },
              {
                value: '∞',
                suffix: '',
                label: 'Impact Forever',
                icon: <SparkleIcon size={24} />,
                color: 'from-amber-500 to-orange-600',
                textColor: 'text-amber-500 dark:text-amber-400',
                angle: 270,
                delay: 0.3,
              },
            ].map((stat, index) => {
              const radius = 210;
              const angleRad = (stat.angle * Math.PI) / 180;
              
              return (
                <motion.div
                  key={index}
                  className="absolute z-10"
                  style={{
                    left: '50%',
                    top: '50%',
                    x: Math.cos(angleRad) * radius - 64,
                    y: Math.sin(angleRad) * radius - 64,
                  }}
                  initial={{ opacity: 0, scale: 0 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: stat.delay + 0.3, duration: 0.5, type: "spring" }}
                >
                  {/* Counter-rotate to keep text upright */}
                  <motion.div
                    animate={{ rotate: -360 }}
                    transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
                    whileHover={{ scale: 1.15 }}
                  >
                    {/* Stat bubble */}
                    <div className="relative group cursor-pointer">
                      {/* Glow on hover */}
                      <div className={`absolute inset-0 bg-linear-to-br ${stat.color} rounded-full blur-xl opacity-0 group-hover:opacity-40 transition-opacity duration-300 scale-150`} />
                      
                      {/* Main bubble */}
                      <div className="relative w-32 h-32 rounded-full bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm border border-gray-200/50 dark:border-gray-700/50 shadow-xl flex flex-col items-center justify-center group-hover:shadow-2xl transition-all p-3">
                        {/* Icon with gradient background */}
                        <div className={`w-10 h-10 rounded-full bg-linear-to-br ${stat.color} flex items-center justify-center text-white mb-2 shadow-lg`}>
                          {stat.icon}
                        </div>
                        
                        {/* Value */}
                        <div className={`text-xl font-bold ${stat.textColor}`}>
                          {typeof stat.value === 'number' ? (
                            <AnimatedCounter value={stat.value} suffix={stat.suffix} duration={1.5} />
                          ) : (
                            stat.value + stat.suffix
                          )}
                        </div>
                        
                        {/* Label */}
                        <div className="text-[11px] text-gray-500 dark:text-gray-400 font-medium text-center px-2">
                          {stat.label}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              );
            })}
            </motion.div>
          </div>

          {/* Mobile Stats Layout - Grid */}
          <div className="md:hidden">
            {/* Center Circle - Mobile */}
            <motion.div
              className="flex justify-center mb-8"
              initial={{ scale: 0, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, type: "spring" }}
            >
              <a 
                href="https://tree-nation.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="relative block cursor-pointer group"
              >
                <div className="absolute inset-0 bg-green-500/30 rounded-full blur-2xl scale-125" />
                <div className="relative w-32 h-32 rounded-full bg-linear-to-br from-green-500 via-emerald-500 to-teal-500 flex items-center justify-center shadow-xl">
                  <div className="absolute inset-2 rounded-full bg-linear-to-br from-green-400/50 to-transparent" />
                  <div className="relative text-center text-white">
                    <TreeIcon size={32} className="mx-auto mb-1" />
                    <div className="text-xs font-medium opacity-90">Powered by</div>
                    <div className="text-sm font-bold">Tree-Nation</div>
                  </div>
                </div>
              </a>
            </motion.div>

            {/* Stats Grid - 2x2 */}
            <div className="grid grid-cols-2 gap-4 px-4">
              {[
                {
                  value: isLoadingStats ? '...' : projects.length,
                  suffix: '+',
                  label: 'Active Projects',
                  icon: <GlobeIcon size={20} />,
                  color: 'from-violet-500 to-purple-600',
                  textColor: 'text-violet-500 dark:text-violet-400',
                },
                {
                  value: isLoadingStats ? '...' : totalSpecies,
                  suffix: '+',
                  label: 'Tree Species',
                  icon: <LeafIcon size={20} />,
                  color: 'from-emerald-500 to-green-600',
                  textColor: 'text-emerald-500 dark:text-emerald-400',
                },
                {
                  value: 100,
                  suffix: '%',
                  label: 'Transparent',
                  icon: <SecureIcon size={20} />,
                  color: 'from-cyan-500 to-teal-600',
                  textColor: 'text-cyan-500 dark:text-cyan-400',
                },
                {
                  value: '∞',
                  suffix: '',
                  label: 'Impact Forever',
                  icon: <SparkleIcon size={20} />,
                  color: 'from-amber-500 to-orange-600',
                  textColor: 'text-amber-500 dark:text-amber-400',
                },
              ].map((stat, index) => (
                <motion.div
                  key={index}
                  className="relative"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1, duration: 0.4 }}
                >
                  <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-2xl p-4 border border-gray-200/50 dark:border-gray-700/50 shadow-lg text-center">
                    <div className={`w-10 h-10 mx-auto rounded-full bg-linear-to-br ${stat.color} flex items-center justify-center text-white mb-2 shadow-md`}>
                      {stat.icon}
                    </div>
                    <div className={`text-2xl font-bold ${stat.textColor}`}>
                      {typeof stat.value === 'number' ? (
                        <AnimatedCounter value={stat.value} suffix={stat.suffix} duration={1.5} />
                      ) : (
                        stat.value + stat.suffix
                      )}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                      {stat.label}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
          
          {/* Data attribution */}
          <motion.div 
            className="mt-12 flex items-center justify-center gap-3 text-gray-500 dark:text-gray-400"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.8 }}
          >
            <div className="h-px w-12 bg-linear-to-r from-transparent to-gray-300 dark:to-gray-600" />
            <span className="text-sm">Data powered by</span>
            <a 
              href="https://tree-nation.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover:opacity-80 transition-opacity"
            >
              <img 
                src={TreeNationLogo} 
                alt="Tree-Nation" 
                className="h-6 w-auto dark:brightness-0 dark:invert"
              />
            </a>
            <div className="h-px w-12 bg-linear-to-l from-transparent to-gray-300 dark:to-gray-600" />
          </motion.div>
        </motion.div>
      </section>

      {/* World Map Section */}
      <section className="py-24 relative overflow-hidden bg-gray-50 dark:bg-gray-800/50">
        <div className="max-w-6xl mx-auto px-4 relative z-10">
          {/* Section Header */}
          <motion.div 
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
              Our Global Impact
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              {isLoadingStats 
                ? 'Loading reforestation projects...' 
                : (
                  <>
                    <span className="text-green-600 dark:text-green-400 font-semibold">{projects.length}</span> verified reforestation projects worldwide
                  </>
                )
              }
            </p>
          </motion.div>
          
          {/* Map Container */}
          <motion.div
            className="relative"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            {/* Map wrapper */}
            <div className="relative bg-white dark:bg-gray-900/80 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-lg">
              {/* Top bar with status */}
              <div className="flex items-center justify-between px-6 py-3 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    <span className="text-green-600 dark:text-green-400 text-xs font-medium">LIVE</span>
                  </div>
                  <div className="h-4 w-px bg-gray-300 dark:bg-gray-600" />
                  <span className="text-gray-500 dark:text-gray-400 text-sm">
                    {isLoadingStats ? 'Loading...' : `${projects.length} Projects`}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-500 dark:text-gray-400 text-sm">Partner: Tree-Nation</span>
                </div>
              </div>
              
              {/* Map content */}
              {!isLoadingStats && projects.length > 0 ? (
                <Suspense fallback={
                  <div className="w-full h-[500px] flex items-center justify-center bg-gray-50 dark:bg-transparent">
                    <div className="text-center">
                      <motion.div 
                        className="mb-4"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                      >
                        <GlobeIcon size={56} className="text-green-500" />
                      </motion.div>
                      <p className="text-gray-500 dark:text-gray-400 text-sm">Loading map...</p>
                    </div>
                  </div>
                }>
                  <WorldMap projects={projects} />
                </Suspense>
              ) : (
                <div className="w-full h-[500px] flex items-center justify-center bg-gray-50 dark:bg-transparent">
                  <div className="text-center">
                    <motion.div 
                      className="mb-4"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    >
                      <GlobeIcon size={56} className="text-green-500" />
                    </motion.div>
                    <p className="text-gray-500 dark:text-gray-400 text-sm">Loading projects...</p>
                  </div>
                </div>
              )}
              
              {/* Bottom stats bar */}
              <div className="flex items-center justify-between px-6 py-3 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2">
                    <TreeIcon size={16} className="text-green-600 dark:text-green-400" />
                    <span className="text-gray-600 dark:text-gray-400 text-sm">
                      {isLoadingStats ? '---' : `${totalSpecies}+ Species`}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckIcon size={16} className="text-green-600 dark:text-green-400" />
                    <span className="text-gray-600 dark:text-gray-400 text-sm">Verified Projects</span>
                  </div>
                </div>
                <div className="text-gray-500 dark:text-gray-500 text-sm">
                  Click markers for details
                </div>
              </div>
            </div>
          </motion.div>
          
          {/* CTA Button - consistent with hero */}
          <motion.div 
            className="mt-12 text-center"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5 }}
          >
            <button
              onClick={() => navigate('/app')}
              className="px-8 py-4 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-full transition-all hover:shadow-lg hover:shadow-green-600/30 hover:scale-105"
            >
              Explore All Projects
            </button>
          </motion.div>
        </div>
      </section>

      {/* Powered By Section */}
      <section className="py-8 md:py-16 px-4 bg-white dark:bg-gray-800">
        <div className="max-w-6xl mx-auto">
          <motion.div 
            className="text-center mb-6 md:mb-12"
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-2 md:mb-4">
              Powered By
            </h2>
            <p className="text-sm md:text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Built with industry-leading blockchain technology and verified reforestation partner
            </p>
          </motion.div>

          <motion.div 
            className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-12"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {/* Mantle Network */}
            <motion.a
              href="https://mantle.xyz"
              target="_blank"
              rel="noopener noreferrer"
              variants={scaleIn}
              className="group flex flex-col items-center gap-2 md:gap-4 p-3 md:p-6 rounded-2xl hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
              whileHover={{ scale: 1.05 }}
            >
              <div className="h-10 md:h-16 flex items-center">
                <img 
                  src={MantleLogo} 
                  alt="Mantle Network" 
                  className="h-8 md:h-12 w-auto brightness-0 dark:brightness-100 group-hover:scale-110 transition-transform"
                />
              </div>
              <div className="text-center">
                <p className="font-semibold text-sm md:text-base text-gray-900 dark:text-white">Mantle Network</p>
                <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400">Blockchain Infrastructure</p>
              </div>
            </motion.a>

            {/* Tree-Nation */}
            <motion.a
              href="https://tree-nation.com"
              target="_blank"
              rel="noopener noreferrer"
              variants={scaleIn}
              className="group flex flex-col items-center gap-2 md:gap-4 p-3 md:p-6 rounded-2xl hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
              whileHover={{ scale: 1.05 }}
            >
              <div className="h-10 md:h-16 flex items-center">
                <img 
                  src={TreeNationLogo} 
                  alt="Tree-Nation" 
                  className="h-8 md:h-12 w-auto dark:brightness-0 dark:invert group-hover:scale-110 transition-transform"
                />
              </div>
              <div className="text-center">
                <p className="font-semibold text-sm md:text-base text-gray-900 dark:text-white">Tree-Nation</p>
                <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400">Official Reforestation Partner</p>
              </div>
            </motion.a>

            {/* Privy */}
            <motion.a
              href="https://privy.io"
              target="_blank"
              rel="noopener noreferrer"
              variants={scaleIn}
              className="group flex flex-col items-center gap-2 md:gap-4 p-3 md:p-6 rounded-2xl hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
              whileHover={{ scale: 1.05 }}
            >
              <div className="h-10 md:h-16 flex items-center">
                <img 
                  src={PrivyLogoBlack} 
                  alt="Privy" 
                  className="h-6 md:h-10 w-auto dark:hidden group-hover:scale-110 transition-transform"
                />
                <img 
                  src={PrivyLogoWhite} 
                  alt="Privy" 
                  className="h-6 md:h-10 w-auto hidden dark:block group-hover:scale-110 transition-transform"
                />
              </div>
              <div className="text-center">
                <p className="font-semibold text-sm md:text-base text-gray-900 dark:text-white">Privy</p>
                <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400">Wallet Infrastructure</p>
              </div>
            </motion.a>

            {/* Chainlink */}
            <motion.a
              href="https://chain.link"
              target="_blank"
              rel="noopener noreferrer"
              variants={scaleIn}
              className="group flex flex-col items-center gap-2 md:gap-4 p-3 md:p-6 rounded-2xl hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
              whileHover={{ scale: 1.05 }}
            >
              <div className="h-10 md:h-16 flex items-center">
                <img 
                  src={ChainlinkLogo} 
                  alt="Chainlink" 
                  className="h-8 md:h-12 w-auto group-hover:scale-110 transition-transform"
                />
              </div>
              <div className="text-center">
                <p className="font-semibold text-sm md:text-base text-gray-900 dark:text-white">Chainlink</p>
                <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400">Price Feed Oracle</p>
              </div>
            </motion.a>
          </motion.div>

          {/* Trust badges */}
          <motion.div 
            className="mt-6 md:mt-12 flex flex-wrap justify-center gap-3 md:gap-6 text-xs md:text-sm text-gray-500 dark:text-gray-400"
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <div className="flex items-center gap-1 md:gap-2">
              <CheckIcon className="w-4 h-4 md:w-[18px] md:h-[18px] text-green-600" />
              <span>Verified Tree Planting</span>
            </div>
            <div className="flex items-center gap-1 md:gap-2">
              <CheckIcon className="w-4 h-4 md:w-[18px] md:h-[18px] text-green-600" />
              <span>On-Chain Transparency</span>
            </div>
            <div className="flex items-center gap-1 md:gap-2">
              <CheckIcon className="w-4 h-4 md:w-[18px] md:h-[18px] text-green-600" />
              <span>Real Environmental Impact</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* FAQ Section - Using new component with glossary terms */}
      <section id="faq" className="bg-white dark:bg-gray-900">
        <FAQSection />
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-white/50 dark:bg-gray-800/50">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6">
            Ready to Make a Difference?
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
            Join us in the fight against climate change. Every tree counts.
          </p>
          <button
            onClick={() => navigate('/app')}
            className="bg-green-600 hover:bg-green-700 text-white px-12 py-5 rounded-full font-bold text-xl transition-all hover:shadow-xl hover:scale-105 inline-flex items-center gap-3"
          >
            <SeedlingIcon size={24} />
            <span>Start Planting</span>
            <span>→</span>
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 dark:bg-gray-950 text-white py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <TreeIcon size={32} />
                <span className="font-bold text-xl">LumaRoots</span>
              </div>
              <p className="text-gray-400 text-sm">
                Blockchain-powered reforestation for a sustainable future.
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-4">Product</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#how-it-works" className="hover:text-white transition-colors">How it Works</a></li>
                <li><a href="#impact" className="hover:text-white transition-colors">Impact</a></li>
                <li><button onClick={() => navigate('/app')} className="hover:text-white transition-colors">Start Planting</button></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Resources</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">Documentation</a></li>
                <li><a href="#faq" className="hover:text-white transition-colors">FAQ</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Support</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Connect</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">Twitter</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Discord</a></li>
                <li><a href="#" className="hover:text-white transition-colors">GitHub</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Medium</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-gray-400 text-sm">
            <p className="flex items-center justify-center gap-1">© 2026 LumaRoots. Built with <LeafIcon size={14} /> for the planet.</p>
            <p className="mt-2">Powered by Mantle Network & Tree-Nation</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
