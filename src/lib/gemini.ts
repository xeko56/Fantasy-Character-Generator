import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export interface CharacterData {
  name: string;
  class: string;
  race: string;
  bio: string;
  stats: {
    strength: number;
    dexterity: number;
    intelligence: number;
    wisdom: number;
    charisma: number;
    constitution: number;
    health: number;
    mana: number;
  };
  alignment: string;
}

export async function generateCharacter(): Promise<CharacterData> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [{ role: 'user', parts: [{ text: "Generate a unique fantasy character with a creative name, race, class, short bio (2 sentences), base stats (total should be around 75), alignment, plus specific combat stats for Health (50-150) and Mana (0-200)." }] }],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          class: { type: Type.STRING },
          race: { type: Type.STRING },
          bio: { type: Type.STRING },
          stats: {
            type: Type.OBJECT,
            properties: {
              strength: { type: Type.NUMBER },
              dexterity: { type: Type.NUMBER },
              intelligence: { type: Type.NUMBER },
              wisdom: { type: Type.NUMBER },
              charisma: { type: Type.NUMBER },
              constitution: { type: Type.NUMBER },
              health: { type: Type.NUMBER },
              mana: { type: Type.NUMBER },
            },
            required: ["strength", "dexterity", "intelligence", "wisdom", "charisma", "constitution", "health", "mana"],
          },
          alignment: { type: Type.STRING },
        },
        required: ["name", "class", "race", "bio", "stats", "alignment"],
      },
    },
  });

  const text = response.text || "{}";
  return JSON.parse(text);
}

export async function generateCharacterPortrait(character: CharacterData, style: "fantasy" | "cartoon" = "fantasy"): Promise<string> {
  const stylePrompt = style === "cartoon" 
    ? "Animated video game character art style, vibrant colors, clean lineart, stylized features, 2D aesthetic, similar to professional character splash art."
    : "Professional dark fantasy portrait, expressive lighting, realistic digital painting textures, orcish/medieval high-detail aesthetic.";

  const prompt = `${stylePrompt} A portrait of a ${character.race} ${character.class} named ${character.name}. ${character.bio} High quality, centered, expressive.`;
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          text: prompt,
        },
      ],
    },
    config: {
      imageConfig: {
        aspectRatio: "1:1",
      },
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }

  throw new Error("Failed to generate image");
}

export async function generateBackstory(character: CharacterData): Promise<string> {
  const prompt = `Write a compelling 1-2 sentence origin story for a ${character.race} ${character.class} named ${character.name}. They are ${character.alignment} and have the following bio: ${character.bio}. Focus on a defining moment or a mysterious secret.`;
  
  const response = await ai.models.generateContent({
    model: "gemini-1.5-flash",
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    config: {
      temperature: 0.8,
    },
  });

  return response.text || "Their past remains a mystery, shrouded in the mists of time.";
}
