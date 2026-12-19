
const express = require("express");
const { GoogleGenAI } = require("@google/genai");

const app = express();
app.use(express.json());
app.use(express.static("."));

app.post("/ask", async (req, res) => {
  try {
    const question = req.body.question;

    if (!question || typeof question !== "string") {
      return res.status(400).json({
        answer: "অনুগ্রহ করে একটি প্রশ্ন লিখুন।"
      });
    }

    // বাংলাদেশের বর্তমান তারিখ ও সময়
    const bangladeshTime = new Intl.DateTimeFormat("bn-BD", {
      dateStyle: "full",
      timeStyle: "long",
      timeZone: "Asia/Dhaka"
    }).format(new Date());

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `তুমি Laka AI Assistant।
বর্তমান বাংলাদেশের তারিখ ও সময়: ${bangladeshTime}

ব্যবহারকারীর প্রশ্নের উত্তর বাংলায় সহজভাবে দাও।
তারিখ বা সময় জানতে চাইলে উপরের বর্তমান
বাংলাদেশ সময় ব্যবহার করে সঠিক উত্তর দাও।

ব্যবহারকারীর প্রশ্ন: ${question}`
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
