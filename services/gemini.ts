import { GoogleGenAI, Type } from "@google/genai";
import { AiAnalysisResult } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const analyzeResume = async (
  jobDescription: string,
  resumeBase64: string,
  mimeType: string = "application/pdf"
): Promise<AiAnalysisResult> => {
  try {
    const model = "gemini-2.5-flash";

    const prompt = `
      Você é um especialista em Recrutamento e Seleção (RH) e um sistema ATS (Applicant Tracking System) avançado.
      
      Analise o currículo fornecido (arquivo em anexo) em relação à Descrição da Vaga abaixo.
      
      Descrição da Vaga:
      "${jobDescription}"
      
      Instruções Específicas:
      1. Calcule a % de compatibilidade (score) de 0 a 100.
      2. Se a compatibilidade for BAIXA (menor que 60%) ou MÉDIA, forneça sugestões concretas de como reescrever as descrições das experiências no currículo para se alinharem melhor à vaga (ex: "Na experiência X, destaque o uso de Y").
      3. Se as habilidades do candidato NÃO se aplicarem à vaga, emita um aviso claro e direto na lista de habilidades faltantes.
      4. Liste os pontos fortes encontrados.
      
      Retorne uma análise detalhada no formato JSON estrito.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: [
        { text: prompt },
        {
            inlineData: {
                mimeType: mimeType,
                data: resumeBase64
            }
        }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: {
              type: Type.NUMBER,
              description: "Uma pontuação de 0 a 100 indicando a força do match.",
            },
            strengths: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Lista de pontos fortes e habilidades encontradas no CV que batem com a vaga.",
            },
            missingSkills: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Lista de habilidades críticas ausentes. Inclua avisos de incompatibilidade aqui se necessário.",
            },
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Ações práticas. Se o match for baixo, inclua sugestões de reescrita de descrições.",
            },
            summary: {
              type: Type.STRING,
              description: "Um breve resumo executivo da análise em português, mencionando explicitamente se o perfil é adequado ou não.",
            },
          },
          required: ["score", "strengths", "missingSkills", "recommendations", "summary"],
        },
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as AiAnalysisResult;
    }
    
    throw new Error("No response text generated");

  } catch (error) {
    console.error("Erro na análise via Gemini:", error);
    return {
      score: 0,
      strengths: [],
      missingSkills: [],
      recommendations: ["Erro ao processar o arquivo. Verifique se é um PDF válido e se a chave de API está correta."],
      summary: "Não foi possível realizar a análise do arquivo."
    };
  }
};