import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { ChatMessage, GroundingLink } from "../types";

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found in environment variables");
  }
  return new GoogleGenAI({ apiKey });
};

// Helper to remove the data:image/xxx;base64, prefix
const cleanBase64 = (dataUrl: string) => {
  return dataUrl.split(',')[1] || dataUrl;
};

const getMimeType = (dataUrl: string) => {
  const match = dataUrl.match(/data:(.*?);base64/);
  return match ? match[1] : 'image/jpeg';
};

/**
 * Edits an image using Gemini 2.5 Flash Image (Nano Banana)
 */
export const editImage = async (
  base64Image: string,
  prompt: string
): Promise<string> => {
  const ai = getAiClient();
  
  // Ensure we have a clean base64 string
  const cleanData = cleanBase64(base64Image);
  const mimeType = getMimeType(base64Image);

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: cleanData,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      // No responseMimeType or Schema allowed for this model currently per instructions
    });

    // Extract image from response
    if (response.candidates && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          return `data:${part.inlineData.mimeType || 'image/jpeg'};base64,${part.inlineData.data}`;
        }
      }
      
      // If no image found, check if there's a text refusal/explanation
      for (const part of response.candidates[0].content.parts) {
        if (part.text) {
           throw new Error(part.text);
        }
      }
    }
    
    throw new Error("No image generated in response.");
  } catch (error) {
    console.error("Error editing image:", error);
    throw error;
  }
};

/**
 * Chat with the room context using Gemini 3 Pro Preview
 */
export const chatWithRoom = async (
  history: ChatMessage[],
  currentImage: string, // The image context
  userMessage: string
): Promise<{ text: string; links: GroundingLink[] }> => {
  const ai = getAiClient();
  const cleanData = cleanBase64(currentImage);
  const mimeType = getMimeType(currentImage);

  try {
    // Construct the history for the chat, but since we need to send the image *with* the latest prompt 
    // to ensure it "sees" the current state, we might use a single turn or carefully constructed history.
    // However, ai.chats.create manages history. To inject the image context effectively for *every* turn 
    // or at least the current turn, it's often easier to send it as part of the user message in a stateless call 
    // OR start a chat with the image as system instruction context (not supported yet for images).
    
    // Strategy: Use generateContent for the single turn with history included as text context if needed, 
    // OR just send the image + text for this turn. 
    // A true "chat" object maintains text history. To add the image, we can send it in the *current* message.
    
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: {
        parts: [
          {
             text: `You are an expert Interior Design Consultant. The user has provided an image of a room. 
             Answer their questions about style, decor, and layout. 
             If they ask for product recommendations, use Google Search to find real items.
             Here is the conversation so far:\n${history.map(h => `${h.role}: ${h.text}`).join('\n')}\n
             User: ${userMessage}`
          },
          {
            inlineData: {
              mimeType: mimeType,
              data: cleanData
            }
          }
        ]
      },
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text || "I couldn't generate a text response.";
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    
    const links: GroundingLink[] = [];
    chunks.forEach((chunk: any) => {
      if (chunk.web?.uri && chunk.web?.title) {
        links.push({
          url: chunk.web.uri,
          title: chunk.web.title,
        });
      }
    });

    return { text, links };

  } catch (error) {
    console.error("Error in chat:", error);
    throw error;
  }
};