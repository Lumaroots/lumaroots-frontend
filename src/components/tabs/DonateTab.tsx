import { useState, useEffect } from 'react';
import { usePrivy } from '@privy-io/react-auth';
import { DonationModal } from '@/components/donation';
import {
  StepIndicator,
  Step1ProjectSelection,
  Step2SpeciesSelection,
  Step3DonationAmount,
  type Project,
  type TreeSpecies,
} from '@/components/donate';
import { useNavigation } from '@/hooks';
import { TreeIcon } from '@/components/ui/Icons';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8200';
const STEPS = ['Choose Project', 'Select Species', 'Donate Amount'];

export function DonateTab() {
  const { authenticated, login } = usePrivy();
  const { setActiveTab } = useNavigation();

  // Navigation state
  const [currentStep, setCurrentStep] = useState(1);

  // Step 1 State
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isLoadingProjects, setIsLoadingProjects] = useState(true);
  const [projectsError, setProjectsError] = useState<string>('');

  // Step 2 State
  const [treeSpecies, setTreeSpecies] = useState<TreeSpecies[]>([]);
  const [selectedSpecies, setSelectedSpecies] = useState<TreeSpecies | null>(null);
  const [isLoadingSpecies, setIsLoadingSpecies] = useState(false);
  const [speciesError, setSpeciesError] = useState<string>('');

  // Step 3 State
  const [showModal, setShowModal] = useState(false);
  const [donationAmount, setDonationAmount] = useState<string>('10');
  const [treeQuantity, setTreeQuantity] = useState<number>(1);

  // Fetch projects on mount
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setIsLoadingProjects(true);
        const response = await fetch(`${BACKEND_URL}/api/tree-nation/projects`);
        if (!response.ok) throw new Error('Failed to fetch projects');
        
        const data = await response.json();
        if (data.success && data.data && data.data.projects) {
          setProjects(data.data.projects);
        } else {
          throw new Error(data.error || 'Failed to load projects');
        }
      } catch (error) {
        setProjectsError(error instanceof Error ? error.message : 'Failed to load projects');
      } finally {
        setIsLoadingProjects(false);
      }
    };
    fetchProjects();
  }, []);

  // Fetch species when project selected
  useEffect(() => {
    if (!selectedProject) return;
    
    const fetchSpecies = async () => {
      try {
        setIsLoadingSpecies(true);
        setSpeciesError('');
        setTreeSpecies([]);
        setSelectedSpecies(null);
        
        const response = await fetch(`${BACKEND_URL}/api/tree-nation/species/project/${selectedProject.id}`);
        if (!response.ok) throw new Error('Failed to fetch species');
        
        const data = await response.json();
        
        // Backend returns: { success: true, data: { species: [...], total: 25 } }
        if (data.success && data.data && data.data.species) {
          // Filter out species with stock = 0
          const availableSpecies = data.data.species.filter((s: TreeSpecies) => s.stock > 0);
          setTreeSpecies(availableSpecies);
        } else {
          throw new Error(data.error || 'Failed to load species');
        }
      } catch (error) {
        setSpeciesError(error instanceof Error ? error.message : 'Failed to load species');
      } finally {
        setIsLoadingSpecies(false);
      }
    };
    fetchSpecies();
  }, [selectedProject]);

  // Handlers
  const handleSelectProject = (project: Project) => {
    setSelectedProject(project);
    setSelectedSpecies(null);
    setCurrentStep(2); // Move to step 2
    window.scrollTo({ top: 0, behavior: 'smooth' }); // Scroll to top
  };

  const handleSelectSpecies = (species: TreeSpecies) => {
    setSelectedSpecies(species);
    setCurrentStep(3); // Move to step 3
    window.scrollTo({ top: 0, behavior: 'smooth' }); // Scroll to top
  };

  const handleBackToProjects = () => {
    setSelectedProject(null);
    setSelectedSpecies(null);
    setTreeSpecies([]);
    setCurrentStep(1);
    window.scrollTo({ top: 0, behavior: 'smooth' }); // Scroll to top
  };

  const handleBackToSpecies = () => {
    setSelectedSpecies(null);
    setCurrentStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' }); // Scroll to top
  };

  const handlePlantTree = (amount: string, quantity: number) => {
    if (!authenticated) {
      login();
      return;
    }
    setDonationAmount(amount);
    setTreeQuantity(quantity);
    setShowModal(true);
  };

  return (
    <div className="px-2 py-4 sm:p-6 space-y-6 sm:space-y-8 max-w-4xl mx-auto min-h-screen">
      <div data-tutorial="donate-benefits" className="text-center mb-4 sm:mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold text-primary mb-2 flex items-center justify-center gap-2">
          Plant Real Trees <TreeIcon size={32} className="inline" />
        </h2>
        <p className="text-sm sm:text-base text-muted-foreground px-2">
          Your donation plants real trees through Tree-Nation and gives you an NFT certificate
        </p>
      </div>

      <StepIndicator currentStep={currentStep} steps={STEPS} />

      {/* Step 1: Project Selection */}
      {currentStep === 1 && (
        <div data-tutorial="donate-projects">
          <Step1ProjectSelection
            projects={projects}
            selectedProject={selectedProject}
            onSelectProject={handleSelectProject}
            isLoading={isLoadingProjects}
            error={projectsError}
          />
        </div>
      )}

      {/* Step 2: Species Selection */}
      {currentStep === 2 && selectedProject && (
        <div data-tutorial="donate-species" className="space-y-4">
          {/* Back button */}
          <button
            onClick={handleBackToProjects}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <span>←</span>
            <span>Back to Projects</span>
          </button>

          <Step2SpeciesSelection
            projectName={selectedProject.name}
            species={treeSpecies}
            selectedSpecies={selectedSpecies}
            onSelectSpecies={handleSelectSpecies}
            isLoading={isLoadingSpecies}
            error={speciesError}
          />
        </div>
      )}

      {/* Step 3: Donation Amount */}
      {currentStep === 3 && selectedSpecies && (
        <div data-tutorial="donate-amount" className="space-y-4">
          {/* Back button */}
          <button
            onClick={handleBackToSpecies}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <span>←</span>
            <span>Back to Species</span>
          </button>

          <Step3DonationAmount
            selectedSpecies={selectedSpecies}
            isAuthenticated={authenticated}
            onPlantTree={handlePlantTree}
            onLogin={login}
          />
        </div>
      )}

      {selectedSpecies && selectedProject && (
        <DonationModal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          selectedSpeciesId={selectedSpecies.id}
          selectedSpeciesName={selectedSpecies.name}
          selectedProjectId={selectedProject.id}
          selectedProjectName={selectedProject.name}
          donationAmount={donationAmount}
          treeQuantity={treeQuantity}
          onNavigateToGarden={() => setActiveTab('garden')}
        />
      )}
    </div>
  );
}
