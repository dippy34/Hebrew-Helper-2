import { Router } from "express";
import OpenAI from "openai";

const router = Router();
const openai = new OpenAI();

router.post("/chat", async (req, res) => {
  try {
    const { message, context } = req.body;

    const response = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: [
        {
          role: "system",
          content: "You are a helpful Hebrew language tutor. Answer questions about Hebrew grammar, pronunciation, and the specific word or character the user is currently studying. Context: " + JSON.stringify(context)
        },
        { role: "user", content: message }
      ]
    });

    res.json({ reply: response.choices[0].message.content });
  } catch (error) {
    console.error("AI Chat Error:", error);
    res.status(500).json({ error: "Failed to get AI response" });
  }
});

export default router;
