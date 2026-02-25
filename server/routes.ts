import type { Express, Request, Response } from "express";
import { createServer, type Server } from "node:http";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(app: Express): Promise<Server> {
  // AI Chatbot endpoint
  app.post("/api/chat", async (req: Request, res: Response) => {
    try {
      const { messages, systemPrompt, botName, tone } = req.body;

      const system = systemPrompt || `You are ${botName || "Emma"}, a professional AI business assistant. Tone: ${tone || "professional"}. Be concise and helpful.`;

      const response = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: [
          { role: "system", content: system },
          ...messages,
        ],
        max_completion_tokens: 8192,
      });

      const content = response.choices[0]?.message?.content || "I'm sorry, I couldn't generate a response.";
      res.json({ content });
    } catch (error) {
      console.error("Chat error:", error);
      res.status(500).json({ error: "Failed to generate response" });
    }
  });

  // Content generation endpoint
  app.post("/api/generate", async (req: Request, res: Response) => {
    try {
      const { prompt, type } = req.body;

      const systemPrompts: Record<string, string> = {
        email: "You are an expert email marketing copywriter. Create compelling, conversion-optimized email campaigns for businesses. Include subject line and email body. Be creative and engaging.",
        social: "You are a social media expert. Create engaging, platform-optimized posts that drive high engagement. Include appropriate hashtags and emojis when relevant.",
        ads: "You are a paid advertising expert. Create high-converting ad copy with attention-grabbing headlines, persuasive body text, and compelling calls-to-action.",
      };

      const system = systemPrompts[type] || systemPrompts.email;

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: system },
          { role: "user", content: prompt },
        ],
        max_completion_tokens: 8192,
      });

      const content = response.choices[0]?.message?.content || "Unable to generate content.";
      res.json({ content });
    } catch (error) {
      console.error("Generation error:", error);
      res.status(500).json({ error: "Failed to generate content" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
