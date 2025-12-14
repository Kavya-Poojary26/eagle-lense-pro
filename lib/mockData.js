// Mock data for 6 Karnataka regions

export const REGIONS = [
  {
    id: 'mangalore',
    name: 'Mangalore',
    displayName: 'Mangalore — Coastal Karnataka',
    coordinates: [12.9141, 74.8560],
    zoom: 11,
    description: 'Ports, coastal erosion, urban spread',
    risks: ['Coastal erosion', 'Port expansion', 'Urban sprawl']
  },
  {
    id: 'bangalore',
    name: 'Bangalore',
    displayName: 'Bangalore — Urban & Tech Hub',
    coordinates: [12.9716, 77.5946],
    zoom: 10,
    description: 'Rapid urbanization, infrastructure growth',
    risks: ['Rapid urbanization', 'Infrastructure expansion', 'Green cover loss']
  },
  {
    id: 'mysuru',
    name: 'Mysuru',
    displayName: 'Mysuru — Heritage City',
    coordinates: [12.2958, 76.6394],
    zoom: 11,
    description: 'Planned expansion & peri-urban growth',
    risks: ['Peri-urban growth', 'Heritage site pressure', 'Water resource depletion']
  },
  {
    id: 'chikkamagaluru',
    name: 'Chikkamagaluru',
    displayName: 'Chikkamagaluru — Western Ghats',
    coordinates: [13.3161, 75.7720],
    zoom: 11,
    description: 'Forests, coffee estates, biodiversity',
    risks: ['Deforestation', 'Coffee estate expansion', 'Biodiversity loss']
  },
  {
    id: 'shivamogga',
    name: 'Shivamogga',
    displayName: 'Shivamogga — Forest & River Basin',
    coordinates: [13.9299, 75.5681],
    zoom: 11,
    description: 'Flood risk, deforestation',
    risks: ['Flood vulnerability', 'Forest degradation', 'River basin changes']
  },
  {
    id: 'belagavi',
    name: 'Belagavi',
    displayName: 'Belagavi — Agriculture & Industrial Zone',
    coordinates: [15.8497, 74.4977],
    zoom: 11,
    description: 'Agricultural & industrial expansion',
    risks: ['Industrial pollution', 'Agricultural land conversion', 'Water stress']
  }
];

// Generate mock NDVI data for a region and year
export const generateNDVIData = (regionId, year) => {
  const baseValues = {
    'mangalore': { base: 0.55, trend: -0.02 },
    'bangalore': { base: 0.45, trend: -0.04 },
    'mysuru': { base: 0.58, trend: -0.015 },
    'chikkamagaluru': { base: 0.75, trend: -0.01 },
    'shivamogga': { base: 0.72, trend: -0.018 },
    'belagavi': { base: 0.52, trend: -0.025 }
  };
  
  const config = baseValues[regionId] || { base: 0.5, trend: -0.02 };
  const yearOffset = year - 2020;
  return (config.base + (config.trend * yearOffset) + (Math.random() * 0.05 - 0.025)).toFixed(3);
};

// Generate mock change detection data
export const generateChangeDetection = (regionId, startYear, endYear) => {
  const changeProfiles = {
    'mangalore': {
      vegetation_loss: 12.4,
      vegetation_gain: 3.2,
      urban_gain: 8.1,
      water_change: -2.3
    },
    'bangalore': {
      vegetation_loss: 18.7,
      vegetation_gain: 2.1,
      urban_gain: 15.3,
      water_change: -5.8
    },
    'mysuru': {
      vegetation_loss: 9.3,
      vegetation_gain: 4.5,
      urban_gain: 6.7,
      water_change: -1.9
    },
    'chikkamagaluru': {
      vegetation_loss: 8.1,
      vegetation_gain: 5.2,
      urban_gain: 3.4,
      water_change: 1.2
    },
    'shivamogga': {
      vegetation_loss: 11.6,
      vegetation_gain: 4.8,
      urban_gain: 4.9,
      water_change: -3.1
    },
    'belagavi': {
      vegetation_loss: 14.2,
      vegetation_gain: 3.7,
      urban_gain: 9.8,
      water_change: -4.2
    }
  };
  
  const yearDiff = Math.max(1, endYear - startYear);
  const profile = changeProfiles[regionId] || changeProfiles['bangalore'];
  
  // Adjust values based on year difference
  const factor = yearDiff / 4;
  
  return {
    vegetation_loss: (profile.vegetation_loss * factor).toFixed(1),
    vegetation_gain: (profile.vegetation_gain * factor).toFixed(1),
    urban_gain: (profile.urban_gain * factor).toFixed(1),
    water_change: (profile.water_change * factor).toFixed(1)
  };
};

// Generate mock overlay GeoJSON data for map
export const generateOverlayData = (regionId, changeType) => {
  const region = REGIONS.find(r => r.id === regionId);
  if (!region) return null;
  
  const [lat, lon] = region.coordinates;
  const spread = 0.05;
  
  // Generate random polygons around the region
  const numPolygons = Math.floor(Math.random() * 8) + 5;
  const features = [];
  
  for (let i = 0; i < numPolygons; i++) {
    const offsetLat = (Math.random() - 0.5) * spread;
    const offsetLon = (Math.random() - 0.5) * spread;
    const size = Math.random() * 0.01 + 0.005;
    
    features.push({
      type: 'Feature',
      properties: {
        changeType: changeType,
        intensity: Math.random() * 0.5 + 0.5
      },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [lon + offsetLon, lat + offsetLat],
          [lon + offsetLon + size, lat + offsetLat],
          [lon + offsetLon + size, lat + offsetLat + size],
          [lon + offsetLon, lat + offsetLat + size],
          [lon + offsetLon, lat + offsetLat]
        ]]
      }
    });
  }
  
  return {
    type: 'FeatureCollection',
    features: features
  };
};

// Parse natural language query (simple rule-based NLP)
export const parseQuery = (query) => {
  const queryLower = query.toLowerCase();
  
  // Extract region
  let region = null;
  for (const r of REGIONS) {
    if (queryLower.includes(r.name.toLowerCase())) {
      region = r.id;
      break;
    }
  }
  
  // Extract years
  const yearPattern = /\b(20\d{2})\b/g;
  const years = query.match(yearPattern);
  let start_year = 2020;
  let end_year = 2024;
  
  if (years && years.length >= 2) {
    start_year = Math.min(parseInt(years[0]), parseInt(years[1]));
    end_year = Math.max(parseInt(years[0]), parseInt(years[1]));
  } else if (years && years.length === 1) {
    start_year = parseInt(years[0]);
    end_year = 2024;
  }
  
  // Extract analysis type
  let analysis_type = 'general';
  if (queryLower.includes('vegetation') || queryLower.includes('forest') || queryLower.includes('green')) {
    analysis_type = 'vegetation';
  } else if (queryLower.includes('urban') || queryLower.includes('city') || queryLower.includes('development')) {
    analysis_type = 'urban';
  } else if (queryLower.includes('water') || queryLower.includes('lake') || queryLower.includes('river')) {
    analysis_type = 'water';
  }
  
  return {
    region: region || 'bangalore',
    start_year,
    end_year,
    analysis_type
  };
};
