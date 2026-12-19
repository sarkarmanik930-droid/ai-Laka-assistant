const express = require("express");
const { GoogleGenAI } = require("@google/genai");

const app = express();
app.use(express.json());
app.use(express.static("."));

app.post("/ask", async (req, res) => {
  try {
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    });

    const response = await ai.models.generateContent({
      model: model: "gemini-3.5-flash-lite",
      contents: req.body.question
    });

    res.json({ answer: response.text });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      answer: "দুঃখিত, AI-এর সঙ্গে সংযোগ হচ্ছে না।"
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("Laka AI server is running");
});
