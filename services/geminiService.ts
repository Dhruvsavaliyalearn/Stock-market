import { GoogleGenAI, Type } from "@google/genai";
import { StockData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateStockData = async (symbol: string): Promise<StockData> => {
  try {
    const modelId = "gemini-3-flash-preview";
    
    const response = await ai.models.generateContent({
      model: modelId,
      contents: `Generate a detailed JSON object for the stock symbol "${symbol}". 
      Assume the current date is today. 
      Provide realistic but simulated data including:
      - Real-time price snapshot (price, change, open, high, low, close)
      - Company profile (sector, CEO, etc.)
      - Financial fundamentals (PE, Market Cap, EPS)
      - Technical analysis indicators (RSI, trend, support/resistance)
      - 4-5 Competitors with comparison metrics
      - 30 days of simulated daily closing price history for a chart
      - 3 recent news headlines related to the company.
      
      Ensure the data is consistent (e.g., High > Low).
      The currency should match the likely exchange for the symbol (e.g., INR for Tata, USD for Apple).
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            symbol: { type: Type.STRING },
            name: { type: Type.STRING },
            exchange: { type: Type.STRING },
            currency: { type: Type.STRING },
            price: { type: Type.NUMBER },
            change: { type: Type.NUMBER },
            changePercent: { type: Type.NUMBER },
            isOpen: { type: Type.BOOLEAN },
            lastUpdated: { type: Type.STRING },
            dayHigh: { type: Type.NUMBER },
            dayLow: { type: Type.NUMBER },
            open: { type: Type.NUMBER },
            prevClose: { type: Type.NUMBER },
            volume: { type: Type.STRING },
            marketCap: { type: Type.STRING },
            peRatio: { type: Type.NUMBER },
            eps: { type: Type.NUMBER },
            dividendYield: { type: Type.NUMBER },
            sector: { type: Type.STRING },
            industry: { type: Type.STRING },
            description: { type: Type.STRING },
            ceo: { type: Type.STRING },
            founded: { type: Type.STRING },
            headquarters: { type: Type.STRING },
            technicals: {
              type: Type.OBJECT,
              properties: {
                trend: { type: Type.STRING, enum: ["Bullish", "Bearish", "Sideways"] },
                support: { type: Type.NUMBER },
                resistance: { type: Type.NUMBER },
                rsi: { type: Type.NUMBER },
                macd: { type: Type.STRING }
              }
            },
            aiAnalysis: {
              type: Type.OBJECT,
              properties: {
                strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
                summary: { type: Type.STRING }
              }
            },
            competitors: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  symbol: { type: Type.STRING },
                  name: { type: Type.STRING },
                  price: { type: Type.NUMBER },
                  marketCap: { type: Type.STRING },
                  peRatio: { type: Type.NUMBER },
                  revenue: { type: Type.STRING }
                }
              }
            },
            history: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  date: { type: Type.STRING },
                  price: { type: Type.NUMBER }
                }
              }
            },
            news: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  source: { type: Type.STRING },
                  time: { type: Type.STRING },
                  sentiment: { type: Type.STRING, enum: ["Positive", "Negative", "Neutral"] }
                }
              }
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No data returned from AI");
    
    return JSON.parse(text) as StockData;
  } catch (error) {
    console.error("Failed to fetch stock data:", error);
    throw error;
  }
};

export const getMarketOverview = async (): Promise<any> => {
    // A simplified call to get some trending tickers
     try {
    const modelId = "gemini-3-flash-preview";
    const response = await ai.models.generateContent({
      model: modelId,
      contents: `List 5 currently trending stocks (mix of US and India) with a very brief reason why. JSON format.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                trending: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            symbol: { type: Type.STRING },
                            name: { type: Type.STRING },
                            reason: { type: Type.STRING },
                            change: { type: Type.NUMBER }
                        }
                    }
                }
            }
        }
      }
    });
    const text = response.text;
    if(!text) return { trending: [] };
    return JSON.parse(text);
  } catch (e) {
      return { trending: [] };
  }
}
