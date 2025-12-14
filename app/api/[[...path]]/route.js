import { NextResponse } from 'next/server';
import { REGIONS, generateNDVIData, generateChangeDetection, generateOverlayData, parseQuery } from '@/lib/mockData';
import { generateAIInsights } from '@/lib/gemini';

export async function GET(request) {
  const { pathname } = new URL(request.url);
  
  // API root
  if (pathname === '/api' || pathname === '/api/') {
    return NextResponse.json({
      name: 'EAGLE Lens API',
      version: '1.0.0',
      description: 'Environmental Analysis & Geospatial Learning Engine',
      endpoints: [
        '/api/regions',
        '/api/analyze',
        '/api/ndvi',
        '/api/overlay'
      ]
    });
  }
  
  // Get all regions
  if (pathname === '/api/regions') {
    return NextResponse.json({ regions: REGIONS });
  }
  
  // Get NDVI data
  if (pathname === '/api/ndvi') {
    const { searchParams } = new URL(request.url);
    const region = searchParams.get('region') || 'bangalore';
    const year = parseInt(searchParams.get('year')) || 2024;
    
    const ndviValue = generateNDVIData(region, year);
    
    return NextResponse.json({
      region,
      year,
      ndvi: parseFloat(ndviValue),
      status: 'success'
    });
  }
  
  // Get overlay data
  if (pathname === '/api/overlay') {
    const { searchParams } = new URL(request.url);
    const region = searchParams.get('region') || 'bangalore';
    const changeType = searchParams.get('type') || 'vegetation_loss';
    
    const overlayData = generateOverlayData(region, changeType);
    
    return NextResponse.json({
      region,
      changeType,
      data: overlayData,
      status: 'success'
    });
  }
  
  return NextResponse.json({ error: 'Endpoint not found' }, { status: 404 });
}

export async function POST(request) {
  const { pathname } = new URL(request.url);
  
  // Main analysis endpoint
  if (pathname === '/api/analyze') {
    try {
      const body = await request.json();
      const { query } = body;
      
      if (!query) {
        return NextResponse.json(
          { error: 'Query is required' },
          { status: 400 }
        );
      }
      
      // Parse natural language query
      const parsedQuery = parseQuery(query);
      const { region, start_year, end_year, analysis_type } = parsedQuery;
      
      // Get region info
      const regionInfo = REGIONS.find(r => r.id === region);
      if (!regionInfo) {
        return NextResponse.json(
          { error: 'Invalid region' },
          { status: 400 }
        );
      }
      
      // Generate NDVI data
      const startNDVI = parseFloat(generateNDVIData(region, start_year));
      const endNDVI = parseFloat(generateNDVIData(region, end_year));
      const ndviChange = (endNDVI - startNDVI).toFixed(3);
      
      // Generate change detection data
      const changeData = generateChangeDetection(region, start_year, end_year);
      
      // Prepare analysis data
      const analysisData = {
        region: regionInfo.name,
        start_year,
        end_year,
        vegetation_loss: changeData.vegetation_loss,
        vegetation_gain: changeData.vegetation_gain,
        urban_gain: changeData.urban_gain,
        water_change: changeData.water_change,
        ndvi_change: ndviChange,
        ndvi_start: startNDVI,
        ndvi_end: endNDVI
      };
      
      // Generate AI insights
      let aiSummary = 'AI insights generation in progress...';
      try {
        aiSummary = await generateAIInsights(analysisData);
      } catch (error) {
        console.error('AI insights error:', error);
        aiSummary = `Analysis Summary: Between ${start_year} and ${end_year}, ${regionInfo.name} experienced ${changeData.vegetation_loss}% vegetation loss and ${changeData.urban_gain}% urban expansion. NDVI changed by ${ndviChange}. Key concerns include ${regionInfo.risks.join(', ')}.`;
      }
      
      // Return complete analysis
      return NextResponse.json({
        status: 'success',
        query: parsedQuery,
        region: regionInfo,
        time_period: `${start_year}–${end_year}`,
        ndvi: {
          start: startNDVI,
          end: endNDVI,
          change: parseFloat(ndviChange)
        },
        changes: {
          vegetation_loss: parseFloat(changeData.vegetation_loss),
          vegetation_gain: parseFloat(changeData.vegetation_gain),
          urban_gain: parseFloat(changeData.urban_gain),
          water_change: parseFloat(changeData.water_change)
        },
        ai_summary: aiSummary,
        analysis_type
      });
      
    } catch (error) {
      console.error('Analysis error:', error);
      return NextResponse.json(
        { error: 'Analysis failed', details: error.message },
        { status: 500 }
      );
    }
  }
  
  return NextResponse.json({ error: 'Endpoint not found' }, { status: 404 });
}
