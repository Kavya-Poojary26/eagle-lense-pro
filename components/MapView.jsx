'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';

// Dynamically import Leaflet components (client-side only)
const MapContainer = dynamic(
  () => import('react-leaflet').then((mod) => mod.MapContainer),
  { ssr: false }
);
const TileLayer = dynamic(
  () => import('react-leaflet').then((mod) => mod.TileLayer),
  { ssr: false }
);
const GeoJSON = dynamic(
  () => import('react-leaflet').then((mod) => mod.GeoJSON),
  { ssr: false }
);
const useMap = dynamic(
  () => import('react-leaflet').then((mod) => mod.useMap),
  { ssr: false }
);

function MapController({ center, zoom }) {
  const map = useMap();
  
  useEffect(() => {
    if (center && zoom) {
      map.setView(center, zoom);
    }
  }, [center, zoom, map]);
  
  return null;
}

export default function MapView({ regionData, analysisResult }) {
  const [overlays, setOverlays] = useState({
    vegetation_loss: true,
    vegetation_gain: false,
    urban_gain: false,
    water_change: false
  });
  const [overlayData, setOverlayData] = useState({});
  const [loading, setLoading] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  
  const defaultCenter = [12.9716, 77.5946]; // Bangalore
  const defaultZoom = 10;
  
  const center = regionData?.coordinates || defaultCenter;
  const zoom = regionData?.zoom || defaultZoom;
  
  useEffect(() => {
    setMapReady(true);
  }, []);
  
  useEffect(() => {
    if (!regionData) return;
    
    const fetchOverlays = async () => {
      setLoading(true);
      const newOverlayData = {};
      
      for (const [type, enabled] of Object.entries(overlays)) {
        if (enabled) {
          try {
            const response = await fetch(
              `/api/overlay?region=${regionData.id}&type=${type}`
            );
            const data = await response.json();
            if (data.data) {
              newOverlayData[type] = data.data;
            }
          } catch (error) {
            console.error(`Error fetching ${type} overlay:`, error);
          }
        }
      }
      
      setOverlayData(newOverlayData);
      setLoading(false);
    };
    
    fetchOverlays();
  }, [regionData, overlays]);
  
  const toggleOverlay = (type) => {
    setOverlays(prev => ({ ...prev, [type]: !prev[type] }));
  };
  
  const getOverlayStyle = (feature) => {
    const { changeType, intensity } = feature.properties;
    
    const colors = {
      vegetation_loss: '#EF4444',
      vegetation_gain: '#10B981',
      urban_gain: '#F97316',
      water_change: '#3B82F6'
    };
    
    return {
      fillColor: colors[changeType] || '#6B7280',
      fillOpacity: 0.4 * intensity,
      color: colors[changeType] || '#6B7280',
      weight: 1,
      opacity: 0.6
    };
  };
  
  if (!mapReady) {
    return (
      <Card className="p-8 bg-slate-900 border-slate-800">
        <div className="flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
          <span className="ml-2 text-slate-300">Loading map...</span>
        </div>
      </Card>
    );
  }
  
  return (
    <Card className="overflow-hidden bg-slate-900 border-slate-800">
      {/* Map Controls */}
      <div className="p-4 bg-slate-800 border-b border-slate-700">
        <div className="flex flex-wrap gap-6">
          <div className="flex items-center space-x-2">
            <Switch
              id="veg-loss"
              checked={overlays.vegetation_loss}
              onCheckedChange={() => toggleOverlay('vegetation_loss')}
            />
            <Label htmlFor="veg-loss" className="text-sm font-medium text-red-400">
              🔴 Vegetation Loss
            </Label>
          </div>
          
          <div className="flex items-center space-x-2">
            <Switch
              id="veg-gain"
              checked={overlays.vegetation_gain}
              onCheckedChange={() => toggleOverlay('vegetation_gain')}
            />
            <Label htmlFor="veg-gain" className="text-sm font-medium text-emerald-400">
              🟢 Vegetation Gain
            </Label>
          </div>
          
          <div className="flex items-center space-x-2">
            <Switch
              id="urban"
              checked={overlays.urban_gain}
              onCheckedChange={() => toggleOverlay('urban_gain')}
            />
            <Label htmlFor="urban" className="text-sm font-medium text-orange-400">
              🟠 Urban Expansion
            </Label>
          </div>
          
          <div className="flex items-center space-x-2">
            <Switch
              id="water"
              checked={overlays.water_change}
              onCheckedChange={() => toggleOverlay('water_change')}
            />
            <Label htmlFor="water" className="text-sm font-medium text-blue-400">
              🔵 Water Change
            </Label>
          </div>
        </div>
      </div>
      
      {/* Map */}
      <div className="relative" style={{ height: '600px' }}>
        {loading && (
          <div className="absolute top-4 right-4 z-[1000] bg-slate-800 px-4 py-2 rounded-lg shadow-lg">
            <div className="flex items-center">
              <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
              <span className="ml-2 text-sm text-slate-300">Loading overlays...</span>
            </div>
          </div>
        )}
        
        <MapContainer
          center={center}
          zoom={zoom}
          style={{ height: '100%', width: '100%' }}
          zoomControl={true}
        >
          <MapController center={center} zoom={zoom} />
          
          {/* Green satellite basemap (Esri World Imagery) */}
          <TileLayer
            attribution='&copy; <a href="https://www.esri.com/">Esri</a>'
            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          />
          
          {/* Change detection overlays */}
          {Object.entries(overlayData).map(([type, data]) => (
            data && (
              <GeoJSON
                key={type}
                data={data}
                style={getOverlayStyle}
              />
            )
          ))}
        </MapContainer>
      </div>
    </Card>
  );
}
