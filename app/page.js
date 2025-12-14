'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Satellite, BarChart3, Brain, Search, MapPin } from 'lucide-react';
import AnalyticsCharts from '@/components/AnalyticsCharts';

// Dynamically import MapView (client-side only due to Leaflet)
const MapView = dynamic(() => import('@/components/MapView'), {
  ssr: false,
  loading: () => (
    <Card className="p-8 bg-slate-900 border-slate-800">
      <div className="flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
      </div>
    </Card>
  )
});

export default function App() {
  const [regions, setRegions] = useState([]);
  const [selectedRegion, setSelectedRegion] = useState('bangalore');
  const [query, setQuery] = useState('');
  const [analysisResult, setAnalysisResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('home');
  
  // Load regions on mount
  useEffect(() => {
    const fetchRegions = async () => {
      try {
        const response = await fetch('/api/regions');
        const data = await response.json();
        setRegions(data.regions || []);
      } catch (error) {
        console.error('Error fetching regions:', error);
      }
    };
    
    fetchRegions();
  }, []);
  
  const handleAnalyze = async () => {
    if (!query.trim()) {
      setError('Please enter a query');
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ query })
      });
      
      if (!response.ok) {
        throw new Error('Analysis failed');
      }
      
      const data = await response.json();
      setAnalysisResult(data);
      setSelectedRegion(data.query.region);
      setActiveTab('map');
    } catch (error) {
      console.error('Analysis error:', error);
      setError('Failed to analyze. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  const handleQuickQuery = (regionId, years) => {
    const region = regions.find(r => r.id === regionId);
    if (region) {
      setQuery(`Analyze vegetation and urban changes in ${region.name} from ${years.start} to ${years.end}`);
    }
  };
  
  const currentRegion = regions.find(r => r.id === selectedRegion);
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-emerald-500/10 rounded-lg">
                <Satellite className="w-8 h-8 text-emerald-400" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-emerald-400">EAGLE Lens</h1>
                <p className="text-xs text-slate-400">Environmental Analysis & Geospatial Learning Engine</p>
              </div>
            </div>
            
            {/* Region Selector */}
            <div className="flex items-center space-x-3">
              <MapPin className="w-5 h-5 text-slate-400" />
              <Select value={selectedRegion} onValueChange={setSelectedRegion}>
                <SelectTrigger className="w-[280px] bg-slate-800 border-slate-700 text-slate-200">
                  <SelectValue placeholder="Select region" />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  {regions.map((region) => (
                    <SelectItem key={region.id} value={region.id} className="text-slate-200">
                      {region.displayName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </header>
      
      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 bg-slate-800 border border-slate-700">
            <TabsTrigger value="home" className="data-[state=active]:bg-emerald-600">
              <Search className="w-4 h-4 mr-2" />
              Home
            </TabsTrigger>
            <TabsTrigger value="map" className="data-[state=active]:bg-emerald-600">
              <MapPin className="w-4 h-4 mr-2" />
              Map View
            </TabsTrigger>
            <TabsTrigger value="analytics" className="data-[state=active]:bg-emerald-600">
              <BarChart3 className="w-4 h-4 mr-2" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="ai" className="data-[state=active]:bg-emerald-600">
              <Brain className="w-4 h-4 mr-2" />
              AI Insights
            </TabsTrigger>
          </TabsList>
          
          {/* Home Tab */}
          <TabsContent value="home" className="space-y-6">
            {/* Hero Section */}
            <Card className="bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950 border-emerald-900">
              <CardHeader>
                <CardTitle className="text-3xl text-emerald-400">AI-Powered Environmental Analytics</CardTitle>
                <CardDescription className="text-slate-300 text-lg">
                  Detect, analyze, and visualize vegetation change, deforestation, urban expansion, and water body changes across Karnataka
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Query Input */}
                  <div className="flex gap-3">
                    <Input
                      placeholder="e.g., Analyze vegetation loss in Chikkamagaluru from 2020 to 2024"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleAnalyze()}
                      className="flex-1 bg-slate-800 border-slate-700 text-slate-200 placeholder:text-slate-500"
                    />
                    <Button
                      onClick={handleAnalyze}
                      disabled={loading || !query.trim()}
                      className="bg-emerald-600 hover:bg-emerald-700"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Analyzing...
                        </>
                      ) : (
                        <>
                          <Search className="w-4 h-4 mr-2" />
                          Analyze
                        </>
                      )}
                    </Button>
                  </div>
                  
                  {error && (
                    <Alert className="bg-red-950 border-red-900">
                      <AlertDescription className="text-red-400">{error}</AlertDescription>
                    </Alert>
                  )}
                  
                  {/* Quick Query Examples */}
                  <div className="pt-4">
                    <p className="text-sm text-slate-400 mb-3">Quick examples:</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {[
                        { region: 'bangalore', label: 'Bangalore Urban Growth', years: { start: 2020, end: 2024 } },
                        { region: 'chikkamagaluru', label: 'Chikkamagaluru Forest Change', years: { start: 2021, end: 2024 } },
                        { region: 'mangalore', label: 'Mangalore Coastal Development', years: { start: 2020, end: 2023 } },
                      ].map((example) => (
                        <Button
                          key={example.region}
                          variant="outline"
                          onClick={() => handleQuickQuery(example.region, example.years)}
                          className="bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-300 justify-start"
                        >
                          {example.label}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="bg-slate-900 border-slate-800">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-emerald-500/10 rounded-lg">
                      <Satellite className="w-6 h-6 text-emerald-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-200">Satellite Analysis</p>
                      <p className="text-xs text-slate-400">NDVI & change detection</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-slate-900 border-slate-800">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-blue-500/10 rounded-lg">
                      <MapPin className="w-6 h-6 text-blue-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-200">6 Karnataka Regions</p>
                      <p className="text-xs text-slate-400">Multi-region support</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-slate-900 border-slate-800">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-purple-500/10 rounded-lg">
                      <Brain className="w-6 h-6 text-purple-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-200">AI Insights</p>
                      <p className="text-xs text-slate-400">Gemini-powered analysis</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-slate-900 border-slate-800">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-orange-500/10 rounded-lg">
                      <BarChart3 className="w-6 h-6 text-orange-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-200">Visual Analytics</p>
                      <p className="text-xs text-slate-400">Interactive charts</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            {/* Region Info */}
            {currentRegion && (
              <Card className="bg-slate-900 border-slate-800">
                <CardHeader>
                  <CardTitle className="text-emerald-400">{currentRegion.displayName}</CardTitle>
                  <CardDescription className="text-slate-400">{currentRegion.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div>
                    <p className="text-sm text-slate-400 mb-2">Key Environmental Risks:</p>
                    <div className="flex flex-wrap gap-2">
                      {currentRegion.risks.map((risk, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-red-950 text-red-400 text-xs rounded-full border border-red-900"
                        >
                          {risk}
                        </span>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
          
          {/* Map View Tab */}
          <TabsContent value="map" className="space-y-6">
            <Card className="bg-slate-900 border-slate-800">
              <CardHeader>
                <CardTitle className="text-emerald-400">Interactive Geospatial View</CardTitle>
                <CardDescription className="text-slate-400">
                  {currentRegion ? `Viewing ${currentRegion.displayName}` : 'Select a region to view'}
                </CardDescription>
              </CardHeader>
            </Card>
            
            <MapView regionData={currentRegion} analysisResult={analysisResult} />
          </TabsContent>
          
          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <Card className="bg-slate-900 border-slate-800">
              <CardHeader>
                <CardTitle className="text-emerald-400">Environmental Analytics Dashboard</CardTitle>
                <CardDescription className="text-slate-400">
                  {analysisResult 
                    ? `Analysis results for ${analysisResult.region.name} (${analysisResult.time_period})`
                    : 'Run an analysis to view detailed charts and statistics'
                  }
                </CardDescription>
              </CardHeader>
            </Card>
            
            <AnalyticsCharts analysisResult={analysisResult} />
          </TabsContent>
          
          {/* AI Insights Tab */}
          <TabsContent value="ai" className="space-y-6">
            <Card className="bg-gradient-to-br from-purple-950 via-slate-900 to-slate-950 border-purple-900">
              <CardHeader>
                <CardTitle className="text-purple-400 flex items-center">
                  <Brain className="w-6 h-6 mr-2" />
                  AI-Powered Environmental Insights
                </CardTitle>
                <CardDescription className="text-slate-400">
                  Gemini AI analysis and recommendations
                </CardDescription>
              </CardHeader>
              <CardContent>
                {analysisResult && analysisResult.ai_summary ? (
                  <div className="space-y-4">
                    <div className="p-6 bg-slate-900 rounded-lg border border-slate-800">
                      <div className="prose prose-invert max-w-none">
                        <div className="whitespace-pre-wrap text-slate-300 leading-relaxed">
                          {analysisResult.ai_summary}
                        </div>
                      </div>
                    </div>
                    
                    {/* Key Findings */}
                    {analysisResult.region && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Card className="bg-slate-900 border-slate-800">
                          <CardHeader>
                            <CardTitle className="text-sm text-slate-300">Region Details</CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-2 text-sm">
                            <p className="text-slate-400"><span className="font-semibold text-emerald-400">Location:</span> {analysisResult.region.name}</p>
                            <p className="text-slate-400"><span className="font-semibold text-emerald-400">Period:</span> {analysisResult.time_period}</p>
                            <p className="text-slate-400"><span className="font-semibold text-emerald-400">Analysis Type:</span> {analysisResult.analysis_type}</p>
                          </CardContent>
                        </Card>
                        
                        <Card className="bg-slate-900 border-slate-800">
                          <CardHeader>
                            <CardTitle className="text-sm text-slate-300">NDVI Metrics</CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-2 text-sm">
                            <p className="text-slate-400"><span className="font-semibold text-emerald-400">Start NDVI:</span> {analysisResult.ndvi.start}</p>
                            <p className="text-slate-400"><span className="font-semibold text-emerald-400">End NDVI:</span> {analysisResult.ndvi.end}</p>
                            <p className="text-slate-400">
                              <span className="font-semibold text-emerald-400">Change:</span>{' '}
                              <span className={analysisResult.ndvi.change < 0 ? 'text-red-400' : 'text-emerald-400'}>
                                {analysisResult.ndvi.change > 0 ? '+' : ''}{analysisResult.ndvi.change}
                              </span>
                            </p>
                          </CardContent>
                        </Card>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Brain className="w-16 h-16 mx-auto text-slate-700 mb-4" />
                    <p className="text-slate-400">Run an analysis to generate AI insights</p>
                    <Button
                      onClick={() => setActiveTab('home')}
                      variant="outline"
                      className="mt-4 bg-slate-800 border-slate-700 hover:bg-slate-700"
                    >
                      Go to Home
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
      
      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-900/50 backdrop-blur-sm mt-12">
        <div className="container mx-auto px-4 py-6">
          <p className="text-center text-sm text-slate-400">
            EAGLE Lens © 2024 | Environmental Analysis & Geospatial Learning Engine | Powered by Gemini AI
          </p>
        </div>
      </footer>
    </div>
  );
}
