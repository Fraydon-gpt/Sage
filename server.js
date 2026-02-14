const express = require("express");
const path = require("path");
const app = express();

// Your API key is stored safely as an environment variable
// In Replit: go to "Secrets" tab and add ANTHROPIC_API_KEY
const API_KEY = process.env.ANTHROPIC_API_KEY;

app.use(express.json({ limit: "10mb" }));
app.use(express.static(path.join(__dirname, "public")));

// API Proxy — keeps your key safe on the server
app.post("/api/chat", async (req, res) => {
  if (!API_KEY) {
    return res.status(500).json({ error: "API key not configured. Add ANTHROPIC_API_KEY to your Secrets." });
  }
  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: req.body.model || "claude-sonnet-4-20250514",
        max_tokens: req.body.max_tokens || 1000,
        system: req.body.system || "",
        messages: req.body.messages || [],
      }),
    });
    const data = await response.json();
    res.json(data);
  } catch (err) {
    console.error("API Error:", err);
    res.status(500).json({ error: "Something went wrong. Please try again." });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`🌿 Sage is running on port ${PORT}`);
  if (!API_KEY) console.warn("⚠️  No API key found! Add ANTHROPIC_API_KEY to Secrets.");
});
