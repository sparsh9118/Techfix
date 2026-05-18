/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// AI Assistant Endpoint
app.post('/api/assistant/chat', async (req, res) => {
  try {
    const { message, history } = req.body;
    
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        {
          role: 'user',
          parts: [{ text: `You are TechSupport+ Assistant. Your goal is to help users with basic technical troubleshooting for electronics and software. 
          Provide step-by-step instructions for small problems. If the problem seems complex, recommend booking a professional technician through our app.
          
          User message: ${message}` }],
        },
        ...(history || []).map((h: any) => ({
          role: h.role,
          parts: [{ text: h.text }],
        })),
      ],
      config: {
        systemInstruction: "Speak like a helpful, professional technical support agent. Keep responses concise and practical.",
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error('Gemini Error:', error);
    res.status(500).json({ error: 'Failed to get AI response' });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
