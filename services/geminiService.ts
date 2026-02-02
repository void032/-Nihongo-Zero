import { GoogleGenAI, Type, Modality } from "@google/genai";
import { GradingResult } from '../types';

// Ensure API key is available
const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const gradeHandwriting = async (
  imageBase64: string,
  targetChar: string,
  romaji: string
): Promise<GradingResult> => {
  if (!apiKey) {
    console.warn("No API Key found. Simulating pass.");
    return { status: 'Pass', feedback: 'API Key missing, defaulting to pass.' };
  }

  try {
    // Clean base64 string (remove data:image/png;base64, prefix if present)
    const cleanBase64 = imageBase64.replace(/^data:image\/(png|jpeg);base64,/, "");

    const prompt = `
      Act as a benevolent Japanese teacher grading an absolute beginner.
      The student is drawing with a computer MOUSE, so the lines will be wobbly, thick, and imperfect.
      
      Target Character: "${targetChar}" (Romaji: ${romaji})
      
      PASS CRITERIA (EXTREMELY LENIENT):
      1. If the drawing has the GENERAL SHAPE or TOPOLOGY of ${targetChar} -> PASS.
      2. IGNORE messy loops, filled-in gaps, stroke order errors, or shaky lines.
      3. IGNORE proportion mistakes (e.g. if one part is too big).
      4. Even if it looks like a rough sketch -> PASS.
      
      FAIL CRITERIA:
      - Only fail if it looks like a COMPLETELY DIFFERENT character or a random scribble.
      
      Instructions:
      - Return "Pass" if it's at least 70% accurate.
      - If "Retry", provide simple feedback on the most missing feature.
      
      Return JSON: {"status": "Pass" | "Retry", "feedback": "Short feedback string"}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/png',
              data: cleanBase64
            }
          },
          { text: prompt }
        ]
      }
    });

    let text = response.text || '{}';
    // Strip markdown code blocks if present
    text = text.replace(/```json/g, '').replace(/```/g, '').trim();

    const result = JSON.parse(text);
    return {
      status: (result.status === 'Pass' || result.status === 'Retry') ? result.status : 'Retry',
      feedback: result.feedback || "Good effort!"
    };

  } catch (error) {
    console.error("Gemini Grading Error:", error);
    return { status: 'Retry', feedback: "Sensei is having trouble seeing the paper. Please try again." };
  }
};

export const generateAdventureScenario = async (
  knownChars: string[]
): Promise<{ scenario: string; options: { label: string; correct: boolean; value: string }[] }> => {
  if (!apiKey) return { 
    scenario: "API Key missing. You see a vending machine. Do you want red or blue?", 
    options: [{label: "Red", value: "あ", correct: true}, {label: "Blue", value: "い", correct: false}] 
  };

  try {
    const charsString = knownChars.join(', ');
    const prompt = `
      Create a very simple mini-text-adventure scenario for a beginner Japanese student.
      The scenario should be described in English.
      The student must choose an action by selecting a Hiragana character they know.
      
      Known Hiragana: ${charsString}
      
      Create a situation (max 2 sentences).
      Provide 2 options. One is the correct/logical choice, one is incorrect/silly.
      The "value" must be one of the known Hiragana characters.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            scenario: { type: Type.STRING },
            options: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  label: { type: Type.STRING, description: "English description of choice" },
                  value: { type: Type.STRING, description: "The single Hiragana character" },
                  correct: { type: Type.BOOLEAN }
                }
              }
            }
          }
        }
      }
    });

    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Adventure Gen Error", error);
    return {
      scenario: "You are at a crossroad.",
      options: [
        { label: "Go Left", value: knownChars[0] || 'あ', correct: true },
        { label: "Go Right", value: knownChars[1] || 'い', correct: false }
      ]
    };
  }
}

export const generatePronunciation = async (text: string): Promise<string | null> => {
  if (!apiKey) return null;
  try {
    // Explicitly ask the model to speak the character to ensure Audio output
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: {
        parts: [{ text: `Say the Japanese character ${text}` }] 
      },
      config: {
        responseModalities: ['AUDIO'], // Using string literal "AUDIO" is safer across different environments
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });
    
    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || null;
  } catch (error) {
    console.error("Gemini TTS Error:", error);
    return null;
  }
};