'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function AnalyticsCharts({ analysisResult }) {
  if (!analysisResult) {
    return (
      <Card className="bg-slate-900 border-slate-800">
        <CardContent className="p-8">
          <p className="text-center text-slate-400">No analysis data available. Run an analysis to see charts.</p>
        </CardContent>
      </Card>
    );
  }
  
  const { changes, ndvi, time_period } = analysisResult;
  
  // Land Use Change Data
  const landUseData = [
    { name: 'Vegetation Loss', value: Math.abs(changes.vegetation_loss), color: '#EF4444' },
    { name: 'Vegetation Gain', value: changes.vegetation_gain, color: '#10B981' },
    { name: 'Urban Expansion', value: changes.urban_gain, color: '#F97316' },
    { name: 'Water Change', value: Math.abs(changes.water_change), color: '#3B82F6' }
  ];
  
  // NDVI Comparison Data
  const ndviData = [
    { year: analysisResult.query.start_year, NDVI: ndvi.start },
    { year: analysisResult.query.end_year, NDVI: ndvi.end }
  ];
  
  // Change Statistics
  const changeStats = [
    { category: 'Vegetation Loss', value: changes.vegetation_loss, fill: '#EF4444' },
    { category: 'Vegetation Gain', value: changes.vegetation_gain, fill: '#10B981' },
    { category: 'Urban Expansion', value: changes.urban_gain, fill: '#F97316' },
    { category: 'Water Change', value: Math.abs(changes.water_change), fill: '#3B82F6' }
  ];
  
  return (
    <div className="space-y-6">
      {/* NDVI Change */}
      <Card className="bg-slate-900 border-slate-800">
        <CardHeader>
          <CardTitle className="text-emerald-400">NDVI Change Over Time</CardTitle>
          <CardDescription className="text-slate-400">
            Normalized Difference Vegetation Index ({time_period})
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={ndviData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="year" stroke="#94A3B8" />
              <YAxis stroke="#94A3B8" domain={[0, 1]} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #334155' }}
                labelStyle={{ color: '#E2E8F0' }}
              />
              <Legend wrapperStyle={{ color: '#94A3B8' }} />
              <Line 
                type="monotone" 
                dataKey="NDVI" 
                stroke="#10B981" 
                strokeWidth={3}
                dot={{ fill: '#10B981', r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
          <div className="mt-4 p-4 bg-slate-800 rounded-lg">
            <p className="text-sm text-slate-300">
              <span className="font-semibold text-emerald-400">NDVI Change:</span>{' '}
              <span className={ndvi.change < 0 ? 'text-red-400' : 'text-emerald-400'}>
                {ndvi.change > 0 ? '+' : ''}{ndvi.change}
              </span>
              {' '}({ndvi.change < 0 ? 'Decrease' : 'Increase'} in vegetation health)
            </p>
          </div>
        </CardContent>
      </Card>
      
      {/* Land Use Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-emerald-400">Land Use Change Distribution</CardTitle>
            <CardDescription className="text-slate-400">Percentage of total area affected</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={landUseData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {landUseData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #334155' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-emerald-400">Change Statistics</CardTitle>
            <CardDescription className="text-slate-400">Comparative analysis of changes</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={changeStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="category" stroke="#94A3B8" angle={-15} textAnchor="end" height={80} />
                <YAxis stroke="#94A3B8" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #334155' }}
                />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                  {changeStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
      
      {/* Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-red-950 to-slate-900 border-red-900">
          <CardContent className="p-6">
            <p className="text-sm text-red-300 mb-1">Vegetation Loss</p>
            <p className="text-3xl font-bold text-red-400">{changes.vegetation_loss}%</p>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-emerald-950 to-slate-900 border-emerald-900">
          <CardContent className="p-6">
            <p className="text-sm text-emerald-300 mb-1">Vegetation Gain</p>
            <p className="text-3xl font-bold text-emerald-400">{changes.vegetation_gain}%</p>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-orange-950 to-slate-900 border-orange-900">
          <CardContent className="p-6">
            <p className="text-sm text-orange-300 mb-1">Urban Expansion</p>
            <p className="text-3xl font-bold text-orange-400">{changes.urban_gain}%</p>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-blue-950 to-slate-900 border-blue-900">
          <CardContent className="p-6">
            <p className="text-sm text-blue-300 mb-1">Water Change</p>
            <p className="text-3xl font-bold text-blue-400">{changes.water_change}%</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
