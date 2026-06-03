const express = require("express");
const cors = require("cors");
const path = require("path");
const axios = require("axios");

const app = express();
const PORT = process.env.PORT || 3000;

const AZURE_API_URL =
  "http://fa339c74-0608-478d-9f62-87c042fd57fb.germanywestcentral.azurecontainer.io/score";
const API_KEY = "UudY0olGIOqtfCOaqDBBHxAYHCpVE1Ku";

app.use(express.static(__dirname));
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.post("/proxy", async (req, res) => {
  try {
    console.log("📤 Sending:", JSON.stringify(req.body, null, 2));

    const response = await axios.post(AZURE_API_URL, req.body, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${API_KEY}`,
      },
    });

    console.log("✅ Azure Response:", JSON.stringify(response.data, null, 2));
    res.json(response.data);
  } catch (error) {
    if (error.response) {
      console.error("❌ Azure ML error status:", error.response.status);
      console.error(
        "❌ Azure ML error body:",
        JSON.stringify(error.response.data, null, 2),
      );
      res.status(error.response.status).json(error.response.data);
    } else {
      console.error("❌ Network error:", error.message);
      res.status(500).json({ error: "Network error", message: error.message });
    }
  }
});

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
