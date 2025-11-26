import { GoogleGenAI, Type, Schema } from "@google/genai";
import { TargetModel, PromptResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    chinese: {
      type: Type.STRING,
      description: "The generated prompt in Chinese.",
    },
    english: {
      type: Type.STRING,
      description: "The generated prompt in English.",
    },
  },
  required: ["chinese", "english"],
};

const getModelInstruction = (model: TargetModel): string => {
  switch (model) {
    case TargetModel.MIDJOURNEY:
      return "Format the English prompt for Midjourney (v6 style). Use comma-separated tags where appropriate, focus on lighting, camera angles, and artistic style. Include parameters like --ar 16:9 or --v 6.0 if relevant to the composition.";
    case TargetModel.FLUX:
      return "Format specifically for the Flux model. Use natural, descriptive language. Focus intensely on texture, realism, and physical details. Avoid abstract terms.";
    case TargetModel.JIMENG:
      return "Format for Jimeng (即梦). The Chinese prompt should be poetic and descriptive, focusing on atmosphere and composition suited for Chinese generative aesthetics.";
    case TargetModel.QWEN:
      return "Format for Qwen (通义万相). Ensure high semantic accuracy and clarity in both languages.";
    default:
      return "Format for a general high-quality image generator.";
  }
};

export const generatePromptFromText = async (
  inputText: string,
  targetModel: TargetModel
): Promise<PromptResult> => {
  const prompt = `
    You are an expert AI Art Prompt Engineer.
    Your task is to expand the following simple concept into a highly detailed, professional image generation prompt.
    
    Input Concept: "${inputText}"
    
    Target Model Optimization: ${targetModel}
    ${getModelInstruction(targetModel)}
    
    Requirements:
    1. Expand the description to include lighting, mood, composition, texture, and artistic style.
    2. Provide the result in both Chinese and English.
    3. The English prompt should be the primary instruction for the AI.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        systemInstruction: "You are a helpful assistant for digital artists. Always respond with JSON.",
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    return JSON.parse(text) as PromptResult;
  } catch (error) {
    console.error("Error generating prompt from text:", error);
    throw error;
  }
};

export const generatePromptWithStyle = async (
  concept: string,
  styleReference: string,
  targetModel: TargetModel
): Promise<PromptResult> => {
  const prompt = `
    You are an expert AI Art Prompt Engineer specializing in "LoRA" style transfer and consistency.
    
    Task: Create a prompt for a NEW CONCEPT that strictly follows the formatting, style, and mandatory tags of a REFERENCE PROMPT.
    
    1. REFERENCE PROMPT (Contains the required style/format):
    "${styleReference}"
    
    2. NEW CONCEPT (The subject to generate):
    "${concept}"
    
    Target Model: ${targetModel}
    
    Instructions:
    - Analyze the REFERENCE PROMPT to identify fixed stylistic tags (e.g., "black outline", "round eyes", "3D render", specific color palettes).
    - Analyze the sentence structure and formatting of the REFERENCE PROMPT.
    - Generate a NEW PROMPT that describes the NEW CONCEPT but "wears the skin" of the REFERENCE PROMPT.
    - RETAIN all mandatory stylistic keywords found in the reference.
    - REPLACE the subject matter of the reference with the NEW CONCEPT.
    
    Output Requirements:
    - Provide the result in both Chinese and English.
    - The output must look like it belongs to the same "series" or "LoRA" as the reference.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        systemInstruction: "You are a helpful assistant for digital artists. Always respond with JSON.",
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    return JSON.parse(text) as PromptResult;
  } catch (error) {
    console.error("Error generating prompt with style:", error);
    throw error;
  }
};

export const generatePromptFromImage = async (
  base64Image: string,
  targetModel: TargetModel
): Promise<PromptResult> => {
  const mimeType = base64Image.startsWith("data:image/png")
    ? "image/png"
    : "image/jpeg";
  const cleanBase64 = base64Image.split(",")[1];

  const prompt = `
    Analyze this image and reverse-engineer a prompt that would generate it.
    
    Target Model Optimization: ${targetModel}
    ${getModelInstruction(targetModel)}
    
    Requirements:
    1. Describe the subject, style, lighting, color palette, composition, and mood in detail.
    2. Provide the result in both Chinese and English.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: cleanBase64,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    return JSON.parse(text) as PromptResult;
  } catch (error) {
    console.error("Error generating prompt from image:", error);
    throw error;
  }
};

export const translatePrompt = async (
  content: string,
  targetLanguage: 'Chinese' | 'English',
  targetModel: TargetModel
): Promise<string> => {
  const prompt = `
    You are an expert AI Art Prompt Translator and Optimizer.
    
    Task: Translate and adapt the following art prompt to ${targetLanguage}.
    
    Input Prompt: "${content}"
    Target Model: ${targetModel}
    
    Requirements:
    1. ${targetLanguage === 'English' ? 'Translate to English. Use comma-separated tags or descriptive sentences best suited for the Target Model. Ensure technical terms (e.g., "ray tracing", "depth of field") are accurate.' : 'Translate to Chinese. Use descriptive, evocative language suitable for Chinese prompt engineering or understanding.'}
    2. Maintain the original artistic intent, style, and composition.
    3. Do not add explanations, just return the translated prompt string.
  `;

  const translationSchema: Schema = {
    type: Type.OBJECT,
    properties: {
      translation: { type: Type.STRING }
    }
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: translationSchema,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    return JSON.parse(text).translation;
  } catch (error) {
    console.error("Error translating prompt:", error);
    throw error;
  }
};

export const editPromptWithInstruction = async (
  currentEnglishPrompt: string,
  instruction: string,
  targetModel: TargetModel
): Promise<PromptResult> => {
  const prompt = `
    You are an expert AI Art Prompt Editor.
    
    Task: Modify the specific parts of the EXISTING PROMPT based on the USER INSTRUCTION.
    
    Existing Prompt: "${currentEnglishPrompt}"
    User Instruction: "${instruction}"
    
    Target Model Optimization: ${targetModel}
    
    Requirements:
    1. Apply the change requested by the user (e.g., change background, add object, change style).
    2. Keep the rest of the prompt intact unless it conflicts with the new instruction.
    3. Ensure the style remains consistent with the ${targetModel} format.
    4. Provide the updated prompt in both Chinese and English.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        systemInstruction: "You are a helpful assistant for digital artists. Always respond with JSON.",
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    return JSON.parse(text) as PromptResult;
  } catch (error) {
    console.error("Error editing prompt:", error);
    throw error;
  }
};
