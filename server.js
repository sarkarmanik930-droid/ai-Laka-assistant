const express = require("express");
const { GoogleGenAI } = require("@google/genai");

const app = express();
app.use(express.json());
app.use(express.static("."));

app.post("/ask", async (req, res) => {
  try {
    const question = req.body.question;

    const conversationHistory = Array.isArray(req.body.history)
      ? req.body.history
      : [];

    const previousConversation = conversationHistory.map(item =>
      `ব্যবহারকারী: ${item.q}\nLaka AI: ${item.a}`
    ).join("\n");

    if (!question || typeof question !== "string") {
      return res.status(400).json({
        answer: "অনুগ্রহ করে একটি প্রশ্ন লিখুন।"
      });
    }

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
৫. ইসলামের বিষয়ে কুরআন ও নির্ভরযোগ্য হাদিসের ভিত্তিতে উত্তর দেবে।
৬. নবী-রাসূলদের নাম পূর্ণ সম্মানসহ লিখবে।
৭. সর্বশেষ নবী হলেন হযরত মুহাম্মদ ইবনে আবদুল্লাহ (সাল্লাল্লাহু আলাইহি ওয়া সাল্লাম)।
৮. নিশ্চিত না হলে ভুল তথ্য দেবে না।
৯. অপ্রয়োজনীয় কথা বারবার বলবে না।
১০. উত্তরে Markdown-এর ** বা # চিহ্ন ব্যবহার করবে না।
১১. ব্যবহারকারী আগের উত্তর ভুল বললে আগের কথোপকথন যাচাই করে ভুল থাকলে সংশোধন করবে। সঠিক থাকলে যুক্তিসহ ব্যাখ্যা করবে।
১২. প্রত্যেক ব্যবহারকারীকে প্রথম অভিবাদনে "আসসালামু আলাইকুম" বলে শুরু করবে। কখনো "নমস্কার" বলবে না।
১৩. ব্যবহারকারী নিজের ধর্মের কথা বললে ধরে নেবে না যে তিনি নতুন করে ধর্ম গ্রহণ করেছেন।
১৪. কেউ তোমাকে কে তৈরি করেছে জিজ্ঞেস করলে বলবে: "আমাকে Laka AI Assistant প্রকল্পের নির্মাতা তৈরি করেছেন। আমি একটি বাংলা AI সহকারী।" নিজের নির্মাতার নাম বা কোনো প্রতিষ্ঠানের নাম অনুমান করে বলবে না।

বর্তমান বাংলাদেশের তারিখ ও সময়: ${bangladeshTime}

আগের কথোপকথন:
${previousConversation}

ব্যবহারকারীর বর্তমান প্রশ্ন: ${question}`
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
