const express = require("express");
const { GoogleGenAI } = require("@google/genai");

const app = express();

app.use(express.json({ limit: "12mb" }));
app.use(express.static("."));

function getAI() {
  const key = process.env.GEMINI_API_KEY;

  if (!key) {
    throw new Error("GEMINI_API_KEY পাওয়া যায়নি।");
  }

  return new GoogleGenAI({ apiKey: key });
}

// সাধারণ AI Chat
app.post("/ask", async (req, res) => {
  try {
    const ai = getAI();
    const question = String(req.body.question || "").trim();

    if (!question) {
      return res.status(400).json({
        error: "প্রশ্ন লিখুন।"
      });
    }

    const history = Array.isArray(req.body.history)
      ? req.body.history.slice(-12)
      : [];

    const conversation = history.map(item => {
      const role = item.role === "assistant"
        ? "Laka AI"
        : "ব্যবহারকারী";

      return role + ": " + String(item.text || "").slice(0, 4000);
    }).join("\n\n");

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents:
        "তুমি Laka AI Assistant। সহজ, সুন্দর ও বন্ধুসুলভ বাংলায় উত্তর দেবে। " +
        "প্রয়োজনে ইংরেজিতেও উত্তর দিতে পারবে।\n\n" +
        (conversation || question)
    });

    res.json({
      answer: response.text || "দুঃখিত, উত্তর পাওয়া যায়নি।"
    });

  } catch (error) {
    console.error("Chat error:", error);

    res.status(500).json({
      error: "AI Chat-এ সমস্যা হয়েছে। API Key বা মডেল পরীক্ষা করুন।"
    });
  }
});

// AI Image Studio
app.post("/generate-image", async (req, res) => {
  try {
    const ai = getAI();

    const prompt = String(req.body.prompt || "").trim();
    const mode = String(req.body.mode || "generate");
    const image = req.body.image || "";
    const mimeType = req.body.mimeType || "image/png";

    if (!prompt) {
      return res.status(400).json({
        success: false,
        error: "ছবির বর্ণনা লিখুন।"
      });
    }

    const instructions = {
      generate: "Create a beautiful high-quality image.",
      logo: "Create a professional and memorable brand logo.",
      "3d": "Create a premium realistic 3D logo.",
      poster: "Create an attractive professional poster.",
      banner: "Create a beautiful professional banner.",
      thumbnail: "Create an eye-catching YouTube thumbnail.",
      cartoon: "Create a beautiful cartoon illustration.",
      enhance: "Improve the uploaded photo's clarity, lighting, colors and details.",
      restore: "Restore the uploaded old photograph while preserving the person's identity.",
      removebg: "Remove the background and isolate the main subject. Use transparency if supported.",
      edit: "Edit the uploaded image according to the user's instructions."
    };

    const fullPrompt =
      (instructions[mode] || instructions.generate) +
      "\nUser instructions: " + prompt;

    let response;

    if (image) {
      if (!["image/png", "image/jpeg", "image/webp"].includes(mimeType)) {
        return res.status(400).json({
          success: false,
          error: "শুধু JPG, PNG অথবা WebP ছবি ব্যবহার করুন।"
        });
      }

      if (image.length > 10 * 1024 * 1024) {
        return res.status(400).json({
          success: false,
          error: "ছবির সাইজ অনেক বড়। ছোট ছবি দিন।"
        });
      }

      // আপলোড করা ছবি সম্পাদনা
      const chat = ai.chats.create({
        model: "gemini-2.5-flash-image"
      });

      response = await chat.sendMessage({
        content: [
          {
            inlineData: {
              mimeType: mimeType,
              data: image
            }
          },
          fullPrompt
        ]
      });

    } else {
      // নতুন ছবি তৈরি
      response = await ai.models.generateContent({
        model: "gemini-2.5-flash-image",
        contents: fullPrompt
      });
    }

    const parts =
      response.candidates?.[0]?.content?.parts || [];

    const imagePart = parts.find(
      part => part.inlineData && part.inlineData.data
    );

    if (!imagePart) {
      const message = parts
        .filter(part => part.text)
        .map(part => part.text)
        .join(" ");

      return res.status(502).json({
        success: false,
        error: message || "AI কোনো ছবি ফেরত দেয়নি। আবার চেষ্টা করুন।"
      });
    }

    res.json({
      success: true,
      image: imagePart.inlineData.data,
      mimeType: imagePart.inlineData.mimeType || "image/png"
    });

  } catch (error) {
    console.error("Image error:", error);

    res.status(500).json({
      success: false,
      error: "ছবি তৈরি বা সম্পাদনায় সমস্যা হয়েছে। পরে আবার চেষ্টা করুন।"
    });
  }
});

// Server চালু
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("Laka AI Assistant চলছে। Port:", PORT);
});
