import countriesData from '@/data/countries.json';

interface CountryInfo {
  name: string;
  flag: string;
}

type CountriesMap = Record<string, CountryInfo>;

const countries: CountriesMap = countriesData;

/**
 * Get country info (name and flag) from country code
 * @param code - ISO 3166-1 alpha-2 country code (e.g., "AU", "US", "ID")
 * @returns CountryInfo with name and flag, or fallback if not found
 */
export function getCountryInfo(code: string): CountryInfo {
  const upperCode = code?.toUpperCase()?.trim();
  
  if (!upperCode) {
    return { name: 'Unknown', flag: '🌍' };
  }
  
  const country = countries[upperCode];
  
  if (country) {
    return country;
  }
  
  // Return the code itself if not found (might be a full country name already)
  return { name: code, flag: '🌍' };
}

/**
 * Get country name from country code
 * @param code - ISO 3166-1 alpha-2 country code
 * @returns Country name or the original code if not found
 */
export function getCountryName(code: string): string {
  return getCountryInfo(code).name;
}

/**
 * Get country flag emoji from country code
 * @param code - ISO 3166-1 alpha-2 country code
 * @returns Flag emoji or globe emoji if not found
 */
export function getCountryFlag(code: string): string {
  return getCountryInfo(code).flag;
}

/**
 * Format location with country name and flag
 * @param location - Location string (can be country code or full name)
 * @returns Formatted string with flag and country name
 */
export function formatLocation(location: string): string {
  if (!location) return '🌍 Unknown';
  
  const info = getCountryInfo(location);
  return `${info.flag} ${info.name}`;
}

/**
 * Format location for display (flag + name, compact version)
 * @param location - Location string
 * @returns JSX-friendly object with flag and name
 */
export function getLocationDisplay(location: string): { flag: string; name: string; formatted: string } {
  const info = getCountryInfo(location);
  return {
    flag: info.flag,
    name: info.name,
    formatted: `${info.flag} ${info.name}`
  };
}
