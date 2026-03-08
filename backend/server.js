const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors({
  origin: "http://localhost:3000",
  methods: ["GET", "POST"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());

app.post("/api/chat", async (req, res) => {
  try {
    const apiKey = process.env.NVIDIA_API_KEY;

    const response = await fetch(
      "https://integrate.api.nvidia.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify(req.body)
      }
    );

    const data = await response.json();
    res.json(data);

  } catch (error) {
    console.error("API Error:", error.message);
    res.status(500).json({ error: error.message || "Backend server error" });
  }
});

app.listen(5050, () => {
  console.log("Server running on http://localhost:5050");
});