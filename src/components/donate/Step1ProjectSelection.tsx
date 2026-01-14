import { useState } from 'react';
import { ProjectCardSkeleton, ImageWithFallback } from '@/components/ui';
import { formatLocation, getLocationDisplay } from '@/utils/country';
import { GlobeIcon, ErrorCircleIcon, SearchIcon } from '@/components/ui/Icons';

export interface Project {
  id: number;
  name: string;
  slug: string;
  description: string;
  location: string;
  image: string;
  status: string;
  lat: number;
  long: number;
  species_price_from: number;
  url: string;
}

interface Step1ProjectSelectionProps {
  projects: Project[];
  selectedProject: Project | null;
  onSelectProject: (project: Project) => void;
  isLoading: boolean;
  error: string;
}

type SortOption = 'default' | 'price-low' | 'price-high' | 'name-az' | 'name-za';

export function Step1ProjectSelection({
  projects,
  selectedProject,
  onSelectProject,
  isLoading,
  error,
}: Step1ProjectSelectionProps) {
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [searchQuery, setSearchQuery] = useState('');

  // Sort and filter projects
  const sortedProjects = [...projects]
    .filter((project) => {
      if (!searchQuery) return true;
      const countryName = getLocationDisplay(project.location).name.toLowerCase();
      return (
        project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        countryName.includes(searchQuery.toLowerCase())
      );
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'price-low':
          return a.species_price_from - b.species_price_from;
        case 'price-high':
          return b.species_price_from - a.species_price_from;
        case 'name-az':
          return a.name.localeCompare(b.name);
        case 'name-za':
          return b.name.localeCompare(a.name);
        default:
          return 0;
      }
    });

  if (isLoading) {
    return (
      <div>
        <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Choose a Planting Project
        </h3>
        <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mb-6 flex items-center gap-2">
          Loading reforestation projects... <GlobeIcon size={18} className="animate-pulse" />
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          {[1, 2, 3, 4].map((i) => (
            <ProjectCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 rounded-lg p-6 text-center">
        <p className="text-red-600 font-medium flex items-center justify-center gap-2">
          <ErrorCircleIcon size={18} /> {error}
        </p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 text-red-700 underline hover:text-red-800"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-600">No projects available at the moment.</p>
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-2">
        Choose a Planting Project
      </h3>
      <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mb-4 sm:mb-6 flex items-center gap-2">
        Select from <strong>{projects.length}</strong> active reforestation projects around the world <GlobeIcon size={18} />
      </p>

      {/* Search and Filter Bar */}
      <div className="mb-4 sm:mb-6 flex flex-col gap-3 sm:gap-4 sm:flex-row">
        {/* Search Input */}
        <div className="flex-1 relative">
          <input
            type="text"
            placeholder="Search projects..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-3 sm:px-4 py-2.5 sm:py-3 pl-9 sm:pl-10 text-sm sm:text-base bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all text-gray-900 dark:text-white placeholder-gray-400"
          />
          <span className="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2"><SearchIcon size={18} /></span>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          )}
        </div>

        {/* Sort Dropdown */}
        <div className="relative sm:w-64">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="w-full px-3 sm:px-4 py-2.5 sm:py-3 pr-10 text-sm sm:text-base bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all appearance-none cursor-pointer font-medium text-gray-900 dark:text-white"
          >
            <option value="default">📋 Sort: Default</option>
            <option value="price-low">💰 Price: Low to High</option>
            <option value="price-high">💎 Price: High to Low</option>
            <option value="name-az">🔤 Name: A to Z</option>
            <option value="name-za">🔡 Name: Z to A</option>
          </select>
          <span className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
            ▼
          </span>
        </div>
      </div>

      {/* Results Count */}
      {searchQuery && (
        <div className="mb-4 text-sm text-gray-600 dark:text-gray-400">
          Found <strong>{sortedProjects.length}</strong> project{sortedProjects.length !== 1 ? 's' : ''} matching "{searchQuery}"
          {sortedProjects.length === 0 && (
            <button
              onClick={() => setSearchQuery('')}
              className="ml-2 text-green-600 dark:text-green-400 hover:text-green-700 underline"
            >
              Clear
            </button>
          )}
        </div>
      )}

      {/* No Results Message */}
      {sortedProjects.length === 0 && searchQuery ? (
        <div className="text-center py-8 sm:py-12 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700">
          <div className="text-4xl sm:text-5xl mb-4">🔍</div>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mb-2">No projects found matching your search</p>
          <button
            onClick={() => setSearchQuery('')}
            className="text-green-600 dark:text-green-400 hover:text-green-700 font-medium underline text-sm sm:text-base"
          >
            Clear filters and show all projects
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {sortedProjects.map((project) => (
          <button
            key={project.id}
            onClick={() => onSelectProject(project)}
            className={`group relative text-left bg-white dark:bg-gray-800 rounded-xl overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 border ${
              selectedProject?.id === project.id
                ? 'ring-2 ring-green-500 shadow-xl border-green-500'
                : 'border-gray-100 dark:border-gray-700 hover:border-green-300 dark:hover:border-green-600'
            }`}
          >
            {/* Project Image - Large Thumbnail */}
            <div className="relative h-36 sm:h-48 overflow-hidden bg-gray-100">
              <ImageWithFallback
                src={project.image}
                alt={project.name}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
              />
              
              {/* Selected Badge */}
              {selectedProject?.id === project.id && (
                <div className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-primary text-primary-foreground rounded-full w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center shadow-lg animate-bounce">
                  <span className="text-lg sm:text-xl font-bold">✓</span>
                </div>
              )}

              {/* Price Badge */}
              <div className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3 bg-white/90 backdrop-blur-sm px-2 py-1 sm:px-3 sm:py-1.5 rounded-full shadow-lg">
                <span className="text-xs sm:text-sm font-bold text-primary">
                  From €{project.species_price_from}/tree
                </span>
              </div>
            </div>

            {/* Project Details */}
            <div className="p-3 sm:p-5 bg-white dark:bg-gray-800">
              <h4 className="font-bold text-base sm:text-lg text-gray-900 dark:text-white mb-1.5 sm:mb-2 line-clamp-1">
                {project.name}
              </h4>
              
              <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-2 sm:mb-3">
                <span className="flex items-center gap-1">
                  {formatLocation(project.location)}
                </span>
              </div>

              {project.description && (
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-2 sm:mb-3">
                  {project.description}
                </p>
              )}

              {/* Footer Info */}
              <div className="flex items-center justify-between pt-2 sm:pt-3 border-t border-gray-100 dark:border-gray-700">
                <div className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-500">
                  📍 {project.lat.toFixed(2)}, {project.long.toFixed(2)}
                </div>
                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="text-[10px] sm:text-xs text-green-600 dark:text-green-400 hover:text-green-700 font-medium flex items-center gap-1 hover:underline"
                >
                  View Details →
                </a>
              </div>
            </div>
          </button>
        ))}
        </div>
      )}
    </div>
  );
}
