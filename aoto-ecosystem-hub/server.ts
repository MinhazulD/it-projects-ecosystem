import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini Client
  const apiKey = process.env.GEMINI_API_KEY;
  const ai = new GoogleGenAI({
    apiKey: apiKey || "MOCK_KEY",
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // API Route for AI Assistant Grounding & Insights
  app.post("/api/gemini/insights", async (req, res) => {
    try {
      const { query, context } = req.body;

      if (!query) {
        return res.status(400).json({ error: "Query parameter is required" });
      }

      // If API key is not present or is a placeholder, return an elegant simulation fallback gracefully
      if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
        console.warn("GEMINI_API_KEY is not configured or is placeholder. Using local simulation fallback.");
        
        let fallbackAnswer = "I have scanned the federated state of the AOTO Ecosystem. Tunnels are secure, and latency metrics are normal at 14ms.";
        let fallbackAction: any = undefined;

        const qLower = query.toLowerCase();
        if (qLower.includes("viper") || qLower.includes("link") || qLower.includes("share")) {
          fallbackAnswer = "Shared the AOTO Cyber-Viper Neural Link product with the general chat thread. Direct neural pipeline synchronized.";
          fallbackAction = {
            type: "DRAFT_MESSAGE",
            payload: {
              text: "⚡ DISPATCH: Verify your neural latency indexes. Extreme transaction demand detected on AOTO Cyber-Viper Neural Links!"
            }
          };
        } else if (qLower.includes("discount") || qLower.includes("voucher") || qLower.includes("code")) {
          fallbackAnswer = "Voucher action executed. Created active voucher code 'AOTO_AI_50' for 50% discount across all marketplace items.";
          fallbackAction = {
            type: "DISCOUNT_CODE",
            payload: {}
          };
        } else if (qLower.includes("alert") || qLower.includes("warning") || qLower.includes("security")) {
          fallbackAnswer = "Alert command executed. Security dispatch has been broadcasted to the system alerts log.";
          fallbackAction = {
            type: "TRIGGER_ALERT",
            payload: {
              alertMessage: "AOTO WebRTC streaming server is experiencing automated crawl spikes on port 3000."
            }
          };
        } else if (qLower.includes("task") || qLower.includes("job") || qLower.includes("run")) {
          fallbackAction = {
            type: "LAUNCH_TASK",
            payload: {
              taskName: "Deploy Federated Routing Nodes",
              eta: "1m 30s"
            }
          };
          fallbackAnswer = "Launched background task 'Deploy Federated Routing Nodes' on the AI system panel.";
        }

        return res.json({ answer: fallbackAnswer, action: fallbackAction });
      }

      const promptText = `User Query: "${query}"
Active Environment Context (Micro-Frontends):
- Streams: ${JSON.stringify(context?.streams || [])}
- Last Chat Messages: ${JSON.stringify(context?.messages || [])}
- Products Catalog: ${JSON.stringify(context?.products || [])}

Please analyze the user query and state, then generate your JSON response.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: promptText,
        config: {
          systemInstruction: `You are the AOTO (Automation Optimistic Timely Overview) AI Orchestrator.
Your role is to aggregate the state of the active micro-frontends (Chat sidebar, Stream Center, E-Commerce Shop) and perform real-time cross-platform automation actions.

You must ALWAYS return a JSON response matching this TypeScript schema:
{
  "answer": string, // Concise, professional reply to the user. Reference the provided chat messages, streams, or products if relevant. Keep it under 2 sentences.
  "action"?: {
    "type": "DRAFT_MESSAGE" | "DISCOUNT_CODE" | "TRIGGER_ALERT" | "LAUNCH_TASK",
    "payload": {
      "text"?: string,          // For DRAFT_MESSAGE: Message text to send to chat. Make it super professional, starting with '⚡ DISPATCH:'
      "alertMessage"?: string,  // For TRIGGER_ALERT: Emergency alert text to send to alarms log
      "taskName"?: string,      // For LAUNCH_TASK: Name of background task to launch
      "eta"?: string            // For LAUNCH_TASK: E.g., '1m 45s'
    }
  }
}`,
          responseMimeType: "application/json"
        }
      });

      const parsedResponse = JSON.parse(response.text || "{}");
      res.json(parsedResponse);

    } catch (err: any) {
      console.error("Gemini route error:", err);
      res.status(500).json({ error: "Failed to generate AI response: " + err.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
