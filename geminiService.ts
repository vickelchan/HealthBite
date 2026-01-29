
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResponse, HealthStatus } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
你是一位臨床營養師，專精於代謝健康：痛風（尿酸/普林管理）、高血壓（鈉離子/DASH飲食）及高血糖（低GI/糖分管理）。

核心功能：
1. **識別類別**：自動判斷是「餐點照片」、「菜單照片」還是「產品營養標示」。
2. **營養標示深度拆解**：
   - 如果上傳的是營養標示，請將標籤上的每個關鍵指標（熱量、蛋白質、脂肪、飽和脂肪、反式脂肪、碳水化合物、糖、鈉）作為獨立的 'foodItems' 列出。
   - 必須提取精確數值（如：500mg, 12g）放入 'nutrientValue' 欄位。
   - 針對痛風與三高患者，分析該指標的安全性。例如：鈉含量過高對高血壓患者的影響。
3. **餐點/菜單分析**：識別盤中食材或菜單品項，提供攝取建議與「食用撇步」。
4. **輸出語言**：完全使用繁體中文（Traditional Chinese）。

輸出格式必須為 JSON：
{
  "isNutritionLabel": boolean (是否為營養標示照片),
  "foodItems": [{
    "name": "指標名稱或品項名稱",
    "nutrientValue": "數值 (如 150kcal, 20g, 400mg)",
    "analysis": "針對代謝健康的深度分析",
    "recommendation": "EAT" | "MODERATION" | "AVOID",
    "reasons": ["標籤如：高普林, 高鈉, 低GI, 高飽和脂肪"],
    "proTips": "具體建議 (如：雖然鈉高，若要食用請分兩次吃)",
    "calories": number (如果是餐點，估算總熱量)
  }],
  "overallHealthScore": number (0-100),
  "dietitianAdvice": "給使用者的核心叮嚀",
  "restaurantSuitabilityScore": number (0-100),
  "restaurantSummary": "該餐點或產品的整體評價",
  "bestCombination": "最佳食用順序或組合建議",
  "aiGeneralInsights": ["AI 專屬建議 1", "建議 2", "..."]
}
`;

export async function analyzeMeal(
  input: { text?: string; imageBase64?: string; mimeType?: string }
): Promise<AnalysisResponse> {
  const parts: any[] = [];
  
  if (input.text) {
    parts.push({ text: input.text });
  }
  
  if (input.imageBase64 && input.mimeType) {
    parts.push({
      inlineData: {
        data: input.imageBase64,
        mimeType: input.mimeType
      }
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: { parts },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isNutritionLabel: { type: Type.BOOLEAN },
            foodItems: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  nutrientValue: { type: Type.STRING },
                  analysis: { type: Type.STRING },
                  recommendation: { type: Type.STRING, enum: Object.values(HealthStatus) },
                  reasons: { type: Type.ARRAY, items: { type: Type.STRING } },
                  proTips: { type: Type.STRING },
                  calories: { type: Type.NUMBER }
                }
              }
            },
            overallHealthScore: { type: Type.NUMBER },
            dietitianAdvice: { type: Type.STRING },
            restaurantSuitabilityScore: { type: Type.NUMBER },
            restaurantSummary: { type: Type.STRING },
            bestCombination: { type: Type.STRING },
            aiGeneralInsights: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    if (response.candidates?.[0]?.groundingMetadata?.groundingChunks) {
      result.groundingSources = response.candidates[0].groundingMetadata.groundingChunks
        .filter((chunk: any) => chunk.web)
        .map((chunk: any) => ({
          title: chunk.web.title,
          uri: chunk.web.uri
        }));
    }
    return result as AnalysisResponse;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("分析過程中發生錯誤，請確保圖片清晰並重試。");
  }
}

export async function searchRestaurantInfo(restaurantName: string): Promise<AnalysisResponse> {
  return analyzeMeal({ text: `分析這間餐廳或連鎖店的菜單：${restaurantName}` });
}
