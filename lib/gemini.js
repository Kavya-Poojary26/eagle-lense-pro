import { GoogleGenerativeAI } from '@google/generative-ai';

const getGeminiClient = () => {
  const apiKey = process.env.EMERGENT_API_KEY;
  
  if (!apiKey) {
    throw new Error('Missing Emergent API key');
  }
  
  return new GoogleGenerativeAI(apiKey);
};

export const generateAIInsights = async (analysisData) => {
  try {
    const genAI = getGeminiClient();
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    
    const prompt = `You are an environmental analyst AI for EAGLE Lens platform.

Analyze the following environmental data and provide a comprehensive executive summary:

Region: ${analysisData.region}
Time Period: ${analysisData.start_year} to ${analysisData.end_year}
Vegetation Loss: ${analysisData.vegetation_loss}%
Vegetation Gain: ${analysisData.vegetation_gain}%
Urban Expansion: ${analysisData.urban_gain}%
Water Body Change: ${analysisData.water_change}%
NDVI Change: ${analysisData.ndvi_change}

Provide:
1. Executive Summary (2-3 sentences)
2. Key Environmental Changes
3. Potential Impact Assessment
4. Sustainable Development Recommendations

Keep it concise and actionable.`;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Error generating AI insights:', error);
    throw error;
  }
};
