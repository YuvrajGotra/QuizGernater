import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import { generateResponse } from './Ai/GeminiModel.js';

const app = express();
const ALLOWED_DIFFICULTIES = new Set(['easy', 'medium', 'hard']);

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.send("hello");
})

app.post('/', async (req, res) => {
    const { topic, numQuestions, difficulty } = req.body;

    if(typeof topic != 'string' || topic.trim() === '') {
        return res.status(400).json({error: 'topic must be a non-empty string.'});
    }

    const numQues = Number(numQuestions);

    if(!Number.isInteger(numQues) || numQues < 5 || numQues > 10) {
        return res.status(400).json({error: 'Number of Questions must be a number and greater then 5 and less then 10'});
    }

    const diff = typeof difficulty === 'string' ? difficulty.toLowerCase() : '';
    if(!ALLOWED_DIFFICULTIES.has(diff)) {
        return res.status(400).send({error: 'difficulty must be one of: easy, medium, hard.'});
    }

    try {
        const response = await generateResponse({
            topic: topic.trim(),
            numQuestions: numQues,
            difficulty: diff,
        });
        
        res.status(200).json({ response });
    } catch (error) {

        console.error('Failed to generate a response:', error);

        res.status(500).json({ error: 'Failed to generate a response.' });
    }
})

app.listen(3000, () => {
    console.log('Server is running on 3000 PORT');
})