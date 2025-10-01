'use client';

import { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { MapPin, RefreshCw, Layers, Filter } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

// Dynamically import Leaflet components to avoid SSR issues
const MapContainer = dynamic(
  () => import('react-leaflet').then((mod) => mod.MapContainer),
  { ssr: false }
);

const TileLayer = dynamic(
  () => import('react-leaflet').then((mod) => mod.TileLayer),
  { ssr: false }
);

const Marker = dynamic(
  () => import('react-leaflet').then((mod) => mod.Marker),
  { ssr: false }
);

const Popup = dynamic(
  () => import('react-leaflet').then((mod) => mod.Popup),
  { ssr: false }
);

interface Sample {
  id: string;
  sampleId: string;
  location: string;
  latitude: number;
  longitude: number;
  arsenic: number;
  cadmium: number;
  chromium: number;
  lead: number;
  mercury: number;
  nickel: number;
  copper: number;
  zinc: number;
  hpi: number | null;
  hei: number | null;
  cd: number | null;
  npi: number | null;
  hpiCategory: string | null;
  heiCategory: string | null;
  cdCategory: string | null;
  npiCategory: string | null;
  createdAt: string;
}

interface MapViewProps {
  refreshKey: number;
}

export function MapView({ refreshKey }: MapViewProps) {
  const [samples, setSamples] = useState<Sample[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<string>('hpi');
  const [mapReady, setMapReady] = useState(false);
  const [L, setL] = useState<any>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Import Leaflet dynamically
  useEffect(() => {
    import('leaflet').then((leaflet) => {
      // Fix for default markers in webpack
      delete (leaflet.Icon.Default.prototype as any)._getIconUrl;
      leaflet.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
      });
      setL(leaflet);
      setMapReady(true);
    });
  }, []);

  const fetchSamples = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/results?limit=200');
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to fetch samples');
      }

      setSamples(result.data);

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch samples';
      setError(errorMessage);
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSamples();
  }, [refreshKey]);

  const getPollutionColor = (category: string | null, index: string) => {
    const colorMap: Record<string, Record<string, string>> = {
      hpi: {
        "Clean": "#22c55e",
        "Moderate": "#eab308",
        "High": "#ef4444"
      },
      hei: {
        "Clean": "#22c55e",
        "Moderate": "#eab308",
        "High": "#ef4444"
      },
      cd: {
        "Low": "#22c55e",
        "Medium": "#eab308",
        "High": "#ef4444"
      },
      npi: {
        "Clean": "#22c55e",
        "Slight": "#86efac",
        "Moderate": "#eab308",
        "Severe": "#ef4444"
      }
    };

    return colorMap[index]?.[category || ''] || "#9ca3af";
  };

  const createCustomIcon = (category: string | null, index: string) => {
    if (!L) return null;
    
    const color = getPollutionColor(category, index);
    
    return L.divIcon({
      className: 'custom-marker',
      html: `<div style="background-color: ${color}; width: 20px; height: 20px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
      iconSize: [20, 20],
      iconAnchor: [10, 10],
      popupAnchor: [0, -10]
    });
  };

  const getFilteredSamples = () => {
    return samples.filter(sample => {
      switch (selectedIndex) {
        case 'hpi':
          return sample.hpi !== null && sample.hpiCategory !== null;
        case 'hei':
          return sample.hei !== null && sample.heiCategory !== null;
        case 'cd':
          return sample.cd !== null && sample.cdCategory !== null;
        case 'npi':
          return sample.npi !== null && sample.npiCategory !== null;
        default:
          return true;
      }
    });
  };

  const getCenterPoint = () => {
    const filteredSamples = getFilteredSamples();
    if (filteredSamples.length === 0) return { lat: 40.7128, lng: -74.0060 }; // Default to NYC
    
    const avgLat = filteredSamples.reduce((sum, sample) => sum + sample.latitude, 0) / filteredSamples.length;
    const avgLng = filteredSamples.reduce((sum, sample) => sum + sample.longitude, 0) / filteredSamples.length;
    
    return { lat: avgLat, lng: avgLng };
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Interactive Map</CardTitle>
          <CardDescription>
            Geographic visualization of groundwater sample locations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-96 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <MapPin className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (samples.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <MapPin className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-2">No sample locations</h3>
          <p className="text-muted-foreground text-center">
            Upload sample data with geographic coordinates to see them on the map.
          </p>
        </CardContent>
      </Card>
    );
  }

  const filteredSamples = getFilteredSamples();
  const center = getCenterPoint();

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="relative" style={{ zIndex: 1000 }}>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Interactive Map</CardTitle>
              <CardDescription>
                Geographic visualization of groundwater pollution levels
              </CardDescription>
            </div>
            <div className="flex items-center gap-2 relative" style={{ zIndex: 1000 }} ref={dropdownRef}>
              <Select value={selectedIndex} onValueChange={setSelectedIndex}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent 
                  className="data-[state=open]:z-50"
                  style={{ zIndex: 9999 }}
                >
                  <SelectItem value="hpi">HPI</SelectItem>
                  <SelectItem value="hei">HEI</SelectItem>
                  <SelectItem value="cd">CD</SelectItem>
                  <SelectItem value="npi">NPI</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm" onClick={fetchSamples}>
                <RefreshCw className="mr-2 h-4 w-4" />
                Refresh
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex flex-wrap gap-2">
            <div className="flex items-center gap-2 text-sm">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span>Clean/Low</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
              <span>Moderate/Medium</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <span>High/Severe</span>
            </div>
            <Badge variant="outline" className="ml-auto">
              {filteredSamples.length} locations
            </Badge>
          </div>
          
          {mapReady && L ? (
            <div className="h-96 w-full rounded-lg overflow-hidden border relative" style={{ zIndex: 1 }}>
              <MapContainer
                center={[center.lat, center.lng]}
                zoom={10}
                style={{ height: '100%', width: '100%', zIndex: 1 }}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {filteredSamples.map((sample) => {
                  let category: string | null = null;
                  switch (selectedIndex) {
                    case 'hpi':
                      category = sample.hpiCategory;
                      break;
                    case 'hei':
                      category = sample.heiCategory;
                      break;
                    case 'cd':
                      category = sample.cdCategory;
                      break;
                    case 'npi':
                      category = sample.npiCategory;
                      break;
                  }

                  const icon = createCustomIcon(category, selectedIndex);
                  
                  return (
                    <Marker
                      key={sample.id}
                      position={[sample.latitude, sample.longitude]}
                      icon={icon}
                    >
                      <Popup>
                        <div className="space-y-2 p-2">
                          <h4 className="font-semibold">{sample.sampleId}</h4>
                          <p className="text-sm text-muted-foreground">{sample.location}</p>
                          <div className="text-xs space-y-1">
                            <p>Coordinates: {sample.latitude.toFixed(4)}, {sample.longitude.toFixed(4)}</p>
                            <p>HPI: {sample.hpi?.toFixed(2)} ({sample.hpiCategory})</p>
                            <p>HEI: {sample.hei?.toFixed(2)} ({sample.heiCategory})</p>
                            <p>CD: {sample.cd?.toFixed(2)} ({sample.cdCategory})</p>
                            <p>NPI: {sample.npi?.toFixed(2)} ({sample.npiCategory})</p>
                          </div>
                          <div className="text-xs space-y-1 border-t pt-2">
                            <p>As: {sample.arsenic} mg/L</p>
                            <p>Cd: {sample.cadmium} mg/L</p>
                            <p>Cr: {sample.chromium} mg/L</p>
                            <p>Pb: {sample.lead} mg/L</p>
                            <p>Hg: {sample.mercury} mg/L</p>
                            <p>Ni: {sample.nickel} mg/L</p>
                            <p>Cu: {sample.copper} mg/L</p>
                            <p>Zn: {sample.zinc} mg/L</p>
                          </div>
                        </div>
                      </Popup>
                    </Marker>
                  );
                })}
              </MapContainer>
            </div>
          ) : (
            <Skeleton className="h-96 w-full" />
          )}
        </CardContent>
      </Card>
    </div>
  );
}