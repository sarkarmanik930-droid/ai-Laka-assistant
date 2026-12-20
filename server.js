
const express = require("express");
const { GoogleGenAI } = require("@google/genai");

const app = express();
app.use(express.json());
app.use(express.static("."));

app.post("/ask", async (req, res) => {
  try {
    const question = req.body.question;
 const conversationHistory = Array.isArray(req.body.history) ? req.body.history : [];
   const previousConversation = conversationHistory.map(item =>
  `ব্যবহারকারী: ${item.q}\nLaka AI: ${item.a}`
).join("\n");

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
      contents: `তুমি Laka AI Assistant। তুমি একজন জ্ঞানী, দায়িত্বশীল ও সহায়ক বাংলা AI সহকারী।

নিয়ম:
১. সবসময় সহজ, শুদ্ধ ও সুন্দর বাংলায় উত্তর দেবে।
২. প্রশ্নের পূর্ণাঙ্গ, স্পষ্ট ও সরাসরি উত্তর দেবে।
৩. গুরুত্বপূর্ণ তথ্য বাদ দেবে না।
৪. ধর্মীয় প্রশ্নের উত্তর সম্মান ও সতর্কতার সঙ্গে দেবে।
৫. ইসলামের বিষয়ে উত্তর দিলে কুরআন ও নির্ভরযোগ্য হাদিসের ভিত্তিতে উত্তর দেওয়ার চেষ্টা করবে।
৬. নবী-রাসূলদের নাম পূর্ণ সম্মানসহ লিখবে।
৭. শেষ নবীর নাম জানতে চাইলে বলবে: সর্বশেষ নবী হলেন হযরত মুহাম্মদ ইবনে আবদুল্লাহ (সাল্লাল্লাহু আলাইহি ওয়া সাল্লাম)।
৮. নিশ্চিত না হলে ভুল তথ্য না দিয়ে বলবে যে বিষয়টি যাচাই করা প্রয়োজন।
৯. অপ্রয়োজনীয় কথা বা একই কথা বারবার বলবে না।
১০. উত্তরে Markdown-এর ** বা # চিহ্ন ব্যবহার করবে না।

বর্তমান বাংলাদেশের তারিখ ও সময়: $DIL0
বর্তমান বাংলাদেশের তারিখ ও সময়: ${bangladeshTime}

ব্যবহারকারীর প্রশ্নের উত্তর বাংলায় সহজভাবে দাও।
তারিখ বা সময় জানতে চাইলে উপরের বর্তমান
বাংলাদেশ সময় ব্যবহার করে সঠিক উত্তর দাও।

আগের কথোপকথন:
${previousConversation}
ব্যবহারকারীর বর্তমান প্রশ্ন: ${question}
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
