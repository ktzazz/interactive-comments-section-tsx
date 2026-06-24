const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json()); // allows the server to understand json

// route for server check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Server is up and running" });
});

// server launch
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
