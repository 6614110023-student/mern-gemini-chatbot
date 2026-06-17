const { GoogleGenAI } = require('@google/genai');
const gemini = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
async function askGemini({ geminiChat, message }) {
    const chat = gemini.chats.create({
        model: geminiChat.model,
        history: geminiChat.history,
        config: {
            maxOutputTokens: 4096,
            temperature: 1.0
        }
    });
    const response = await chat.sendMessage({ message });
    return response.text;
}

module.exports = { askGemini };