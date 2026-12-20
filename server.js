const express = require("express");
const { GoogleGenAI } = require("@google/genai");

const app = express();

app.use(express.json({ limit: "12mb" }));
app.use(express.static("."));

const apiKey = process.env.GEMINI_API_KEY;

function getAI() {
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY সেট করা নেই। Render Environment Variables পরীক্ষা করুন।");
  }
  return new GoogleGenAI({ apiKey });
}

// বাংলা AI Chat
app.post("/ask", async (req, res) => {
  try {
    const ai = getAI();
    const question = String(req.body.question || "").trim();

    if (!question) {
      return res.status(400).json({ error: "আপনার প্রশ্ন লিখুন।" });
    }

    const history = Array.isArray(req.body.history)
      ? req.body.history.slice(-12)
      : [];

    const conversation = history
      .map((item) => {
        const role = item.role === "assistant" ? "Laka AI" : "ব্যবহারকারী";
        const text = String(item.text || "").slice(0, 4000);
        return role + ": " + text;
      })
      .join("\n\n");

    const interaction = await ai.interactions.create({
      model: "gemini-3.8-flash",
      system_instruction:
        "তুমি Laka AI Assistant। তুমি বন্ধুসুলভ, বুদ্ধিমান ও সহায়ক বাংলা AI সহকারী। ব্যবহারকারী বাংলায় প্রশ্ন করলে সহজ ও সুন্দর বাংলায় উত্তর দেবে। প্রয়োজন হলে ইংরেজিতেও উত্তর দিতে পারবে। উত্তর পরিষ্কার, নির্ভুল ও উপকারী রাখবে।",
      input: conversation || question
    });

    const answer = interaction.output_text || "দুঃখিত, এই মুহূর্তে উত্তর তৈরি করা যায়নি।";

    res.json({ answer });

  } catch (error) {
    console.error("Chat error:", error);
    res.status(500).json({
      error: "AI উত্তর দিতে সমস্যা হয়েছে। API Key ও Render Logs পরীক্ষা করুন।"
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

    const modeInstructions = {
      generate: "Create a beautiful, high-quality image.",
      logo: "Create a professional, clean and memorable brand logo.",
      "3d": "Create a premium 3D logo with realistic depth and lighting.",
      poster: "Create a professional, attractive poster design.",
      banner: "Create a polished, eye-catching banner design.",
      thumbnail: "Create a highly engaging YouTube thumbnail.",
      cartoon: "Create a beautiful cartoon-style illustration.",
      enhance: "Improve the uploaded photo's clarity, lighting, colors and details while preserving the original subject.",
      restore: "Restore the uploaded old or damaged photograph, preserving the original person's identity and appearance.",
      removebg: "Remove the background from the uploaded image. Keep the main subject clear and isolated. Use a transparent background if supported.",
      edit: "Edit the uploaded image according to the user's instructions while preserving details not requested to change."
    };

    const instruction = modeInstructions[mode] || modeInstructions.generate;

    const fullPrompt =
      instruction + "\nUser's instructions: " + prompt +
      "\nCreate the image now. Return an image, not just a description.";

    const input = [];

    if (image) {
      if (!["image/png", "image/jpeg", "image/webp"].includes(mimeType)) {
        return res.status(400).json({
          success: false,
          error: "শুধু PNG, JPEG অথবা WebP ছবি ব্যবহার করুন।"
        });
      }

      if (image.length > 10 * 1024 * 1024) {
        return res.status(400).json({
          success: false,
          error: "আপলোড করা ছবি অনেক বড়। ছোট ছবি ব্যবহার করুন।"
        });
      }

      input.push({
        type: "image",
        mime_type: mimeType,
        data: image
      });
    }

    input.push({
      type: "text",
      text: fullPrompt
    });

    const interaction = await ai.interactions.create({
      model: "gemini-3.1-flash-image",
      input,
      response_format: {
        type: "image",
        mime_type: "image/png"
      }
    });

    const generatedImage = interaction.output_image;

    if (!generatedImage || !generatedImage.data) {
      return res.status(502).json({
        success: false,
        error: "AI ছবি তৈরি করতে পারেনি। অন্য বর্ণনা দিয়ে আবার চেষ্টা করুন।"
      });
    }

    res.json({
      success: true,
      image: generatedImage.data,
      mimeType: generatedImage.mime_type || "image/png"
    });

  } catch (error) {
    console.error("Image generation error:", error);
    res.status(500).json({
      success: false,
      error: "ছবি তৈরি করতে সমস্যা হয়েছে। API Key, মডেল অ্যাক্সেস ও Render Logs পরীক্ষা করুন।"
    });
  }
});

// Server চালু
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("Laka AI Assistant চলছে Port:", PORT);
});