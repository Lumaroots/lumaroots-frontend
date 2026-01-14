import { SpeciesCardSkeleton } from '@/components/ui';
import { SeedlingIcon, ErrorCircleIcon } from '@/components/ui/Icons';

export interface TreeSpecies {
  id: number;
  name: string;
  life_time_CO2: number; // Changed from co2_per_year
  price: number; // Changed from price_usd
  project_id: number;
  stock: number;
}

interface Step2SpeciesSelectionProps {
  projectName: string;
  species: TreeSpecies[];
  selectedSpecies: TreeSpecies | null;
  onSelectSpecies: (species: TreeSpecies) => void;
  isLoading: boolean;
  error: string;
}

export function Step2SpeciesSelection({
  projectName,
  species,
  selectedSpecies,
  onSelectSpecies,
  isLoading,
  error,
}: Step2SpeciesSelectionProps) {
  if (isLoading) {
    return (
      <div>
        <h3 className="text-lg sm:text-xl font-semibold text-gray-800 dark:text-white mb-3 sm:mb-4">
          Choose Tree Species
        </h3>
        <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mb-4 sm:mb-6 flex items-center gap-2">
          Loading tree species for <strong>{projectName}</strong>... <SeedlingIcon size={18} className="animate-pulse" />
        </p>
        <div className="grid gap-3 grid-cols-1 sm:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <SpeciesCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 sm:p-6 text-center border border-red-200 dark:border-red-800">
        <p className="text-sm sm:text-base text-red-600 dark:text-red-400 font-medium flex items-center justify-center gap-2">
          <ErrorCircleIcon size={18} /> {error}
        </p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 text-sm sm:text-base text-red-700 dark:text-red-400 underline hover:text-red-800"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (species.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 sm:p-8 text-center border border-gray-100 dark:border-gray-700">
        <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">No tree species available for this project.</p>
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white mb-3 sm:mb-4">
        Choose Tree Species
      </h3>
      <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mb-4 sm:mb-6">
        Select a tree species from the <strong>{projectName}</strong> project
      </p>

      <div className="grid gap-3 grid-cols-1 sm:grid-cols-2">
        {species.map((tree) => (
          <button
            key={tree.id}
            onClick={() => onSelectSpecies(tree)}
            className={`text-left p-3 sm:p-4 rounded-xl transition-all hover:shadow-lg bg-white dark:bg-gray-800 border ${
              selectedSpecies?.id === tree.id
                ? 'border-green-500 ring-2 ring-green-500 shadow-lg'
                : 'border-gray-100 dark:border-gray-700 hover:border-green-300 dark:hover:border-green-600'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 sm:gap-4">
              <div className="flex-1">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-gray-900 dark:text-white text-base sm:text-lg truncate">
                      {tree.name}
                    </h4>
                    <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
                      {tree.stock > 0 ? (
                        <span className="text-green-600 dark:text-green-400">✓ In Stock ({tree.stock.toLocaleString()})</span>
                      ) : (
                        <span className="text-red-600 dark:text-red-400">✗ Out of Stock</span>
                      )}
                    </p>
                  </div>
                  {selectedSpecies?.id === tree.id && (
                    <div className="bg-green-500 text-white rounded-full w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center ml-2 shrink-0 shadow">
                      <span className="text-xs sm:text-sm font-bold">✓</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 sm:gap-4 mt-2 sm:mt-3 text-xs sm:text-sm">
                  <span className="text-blue-600 dark:text-blue-400 font-medium">
                    🌿 {tree.life_time_CO2} kg CO₂ lifetime
                  </span>
                </div>
              </div>

              <div className="text-right shrink-0">
                <div className="text-xl sm:text-2xl font-bold text-green-600 dark:text-green-400">
                  €{tree.price}
                </div>
                <p className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400 mt-0.5 sm:mt-1">per tree</p>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
