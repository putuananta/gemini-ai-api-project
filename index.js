import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { GoogleGenAI } from '@google/genai';

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const GEMINI_MODEL = "gemini-2.5-flash"

const ai = new GoogleGenAI(process.env.GEMINI_API_KEY);

app.post('/api/chat', async (req, res) => {
    const { conversation } = req.body;
    try {
        if (!Array.isArray(conversation)) throw new Error("Messages must be an array!");
        console.log(conversation);

        const contents = conversation.map(({ role, content }) => ({
            role,
            parts: [{ text: content }]
        }));

        console.log(contents);

        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents,
            config: {
                temperature: 0.9,
                systemInstruction: "Jawab hanya menggunakan Bahasa Indonesia.",
            },
        });

        res.status(200).json({
            result: response.text
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


const port = process.env.PORT || 3000;

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});
