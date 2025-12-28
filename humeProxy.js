// humeProxy.js
import express from 'express';
import { HumeClient } from 'hume';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(express.json());

const hume = new HumeClient({
  apiKey: process.env.HUME_API_KEY
});

app.post('/tts', async (req, res) => {
  try {
    const { text, voiceName } = req.body;
    const response = await hume.tts.synthesizeJson({
      utterances: [{
        voice: { name: voiceName || "TikTok Fashion Influencer", provider: undefined },
        text,
      }],
      numGenerations: 1
    });
    const audio = response.generations[0].audio;
    res.json({ audio });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.HUME_PROXY_PORT || 4000;
app.listen(PORT, () => console.log(`Hume TTS Proxy running on port ${PORT}`));
