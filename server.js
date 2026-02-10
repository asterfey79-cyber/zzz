import express from "express";
import cors from "cors";
import OpenAI from "openai";

const app = express();
app.use(cors());
app.use(express.json());

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY, // set in env; DO NOT hardcode
});

// NOTE: This endpoint matches API_ENDPOINT = "/api/ai" in the HTML.
app.post("/api/ai", async (req, res) => {
  try {
    const { system, prompt, history, cfg } = req.body ?? {};

    const mappedHistory = Array.isArray(history)
      ? history.map((h) => ({
          role: h?.role === "model" ? "assistant" : "user",
          content: [{ type: "text", text: h?.parts?.[0]?.text ?? "" }],
        }))
      : [];

    const input = [
      { role: "system", content: [{ type: "text", text: system || "" }] },
      ...mappedHistory,
      { role: "user", content: [{ type: "text", text: prompt || "" }] },
    ];

    const response = await client.responses.create({
      model: "gpt-5.2",
      input,
      temperature: cfg?.temperature ?? 1.0,
      top_p: cfg?.topP ?? 1.0,
      max_output_tokens: cfg?.maxOutputTokens ?? 1024,
    });

    res.json({
      model: response.model,
      text: response.output_text || "",
    });
  } catch (err) {
    res.status(500).json({ error: "OpenAI call failed" });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Server running on http://localhost:${port}`));
