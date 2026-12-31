import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateResponse({ topic, numQuestions, difficulty }) {
    const prompt = `Generate ${numQuestions} ${difficulty}-difficulty questions about "${topic}".`

    const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: prompt
    }, { timeout_ms: 120_000 });

    if (typeof interaction.output_text !== 'string' || interaction.output_text.trim() === '') {
        throw new Error('Gemini returned no text output.');
    }

    return interaction.output_text;
}
