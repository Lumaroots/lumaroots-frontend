import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { formatLocation } from '@/utils/country';

// Fix for default marker icon in production
// eslint-disable-next-line @typescript-eslint/no-explicit-any
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Custom green tree marker icon with pulsing animation - smaller size
const treeIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60" width="60" height="60">
      <!-- Pulsing ripple circles (breathing animation) - smaller -->
      <circle cx="30" cy="30" r="12" fill="#16a34a" opacity="0.2">
        <animate attributeName="r" from="12" to="25" dur="3s" repeatCount="indefinite"/>
        <animate attributeName="opacity" from="0.2" to="0" dur="3s" repeatCount="indefinite"/>
      </circle>
      <circle cx="30" cy="30" r="12" fill="#16a34a" opacity="0.2">
        <animate attributeName="r" from="12" to="25" dur="3s" begin="1s" repeatCount="indefinite"/>
        <animate attributeName="opacity" from="0.2" to="0" dur="3s" begin="1s" repeatCount="indefinite"/>
      </circle>
      
      <!-- Main marker icon -->
      <circle cx="30" cy="30" r="10" fill="#16a34a" stroke="#fff" stroke-width="2"/>
      <circle cx="30" cy="30" r="7" fill="#22c55e"/>
      <path d="M30 25 L28 29 L29 29 L27 33 L29.5 30 L28.5 30 L30 26 L31.5 30 L30.5 30 L33 33 L31 29 L32 29 Z" fill="#fff"/>
    </svg>
  `),
  iconSize: [50, 50],
  iconAnchor: [25, 25],
  popupAnchor: [0, -25],
});

interface Project {
  id: number;
  name: string;
  location: string;
  lat: number;
  long: number;
  species_price_from: number;
}

interface WorldMapProps {
  projects: Project[];
}

// Component to fit bounds to all markers
function FitBounds({ projects }: { projects: Project[] }) {
  const map = useMap();

  useEffect(() => {
    if (projects.length > 0) {
      const bounds = L.latLngBounds(
        projects.map((p) => [p.lat, p.long] as [number, number])
      );
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 4 });
    }
  }, [projects, map]);

  return null;
}

export function WorldMap({ projects }: WorldMapProps) {
  return (
    <div className="w-full h-[500px] rounded-2xl overflow-hidden shadow-2xl border-4 border-white">
      <MapContainer
        center={[20, 0]}
        zoom={2}
        scrollWheelZoom={false}
        doubleClickZoom={true}
        dragging={true}
        className="w-full h-full"
        style={{ background: '#e0f2fe' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {projects.map((project) => (
          <Marker
            key={project.id}
            position={[project.lat, project.long]}
            icon={treeIcon}
          >
            <Popup>
              <div className="text-sm">
                <h4 className="font-bold text-green-700 mb-1">{project.name}</h4>
                <p className="text-gray-600 text-xs mb-1">{formatLocation(project.location)}</p>
                <p className="text-gray-600 text-xs mb-2">
                  💰 From €{project.species_price_from}/tree
                </p>
                <p className="text-xs text-gray-500">
                  Lat: {project.lat.toFixed(2)}, Long: {project.long.toFixed(2)}
                </p>
              </div>
            </Popup>
          </Marker>
        ))}

        <FitBounds projects={projects} />
      </MapContainer>
    </div>
  );
}
