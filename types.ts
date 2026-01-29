
export enum HealthStatus {
  EAT = 'EAT',
  MODERATION = 'MODERATION',
  AVOID = 'AVOID'
}

export interface FoodItemAnalysis {
  name: string;
  analysis: string;
  recommendation: HealthStatus;
  reasons: string[];
  proTips?: string; 
  calories?: number; // Estimated calorie count
  nutrientValue?: string; // e.g., "500mg", "15g", "12%"
}

export interface AnalysisResponse {
  foodItems: FoodItemAnalysis[];
  overallHealthScore: number;
  dietitianAdvice: string;
  restaurantSuitabilityScore: number;
  restaurantSummary: string;
  bestCombination?: string;
  aiGeneralInsights?: string[]; // General health management suggestions
  groundingSources?: Array<{ title: string; uri: string }>;
  isNutritionLabel?: boolean; // Flag to indicate if the analysis is for a nutrition label
}

export interface AppState {
  isAnalyzing: boolean;
  result: AnalysisResponse | null;
  error: string | null;
  imagePreview: string | null;
}
