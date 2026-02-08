
import { GoogleGenAI } from "@google/genai";

// Always initialize GoogleGenAI with a named parameter using process.env.API_KEY directly
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeSelfie = async (base64Image: string): Promise<boolean> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          { inlineData: { data: base64Image.split(',')[1], mimeType: 'image/jpeg' } },
          { text: "Existe um rosto humano visível e claro nesta imagem? Responda apenas 'SIM' ou 'NAO'." }
        ]
      }
    });

    // Access the .text property directly (not as a method)
    return response.text?.trim().toUpperCase() === 'SIM';
  } catch (error) {
    console.error("Erro ao analisar selfie:", error);
    // Fallback para permitir o fluxo em caso de erro de API (para fins de demonstração)
    return true; 
  }
};

/**
 * Nota: Como não temos um banco de dados real de vetores faciais neste ambiente SPA,
 * simularemos a busca inteligente. Em um ambiente real, processaríamos o 'face descriptor'
 * e buscaríamos em um banco como Pinecone ou Weaviate.
 */
export const simulateSearch = async (selfieUrl: string, totalPhotos: number) => {
  // Simulando latência de processamento de IA
  await new Promise(resolve => setTimeout(resolve, 3000));
  
  // Retornaremos índices aleatórios das fotos iniciais como "resultados" para demonstração
  const results = Array.from({ length: Math.floor(Math.random() * 4) + 1 }, () => Math.floor(Math.random() * totalPhotos));
  return Array.from(new Set(results)); // Unique matches
};
