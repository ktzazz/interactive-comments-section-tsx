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

const fs = require("fs");
const path = require("path");

// route to get all the comments
app.get("/api/comments", (req, res) => {
  // __dirname is a global Node variable. Means: the exact location of server.js and with path.join we join the actual route with "data.json" so we can have the perfect file route
  const dataPath = path.join(__dirname, "data.json");

  // read the file, the format in which it'll be read is utf8, plain text.
  // when it finishes returns two values: an error (err) if something went wrong or the clean data
  fs.readFile(dataPath, "utf8", (err, data) => {
    if (err) {
      // if something went wrong throw a 500 error means something crash in the server
      console.error("Error reading data file:", err);
      res.status(500).json({ error: "Could not load data" });
    }

    // when node reads the data.json file it's a big string
    // json.parse(data) converts the text of the file to an object JSON
    // res.json takes that object and sends it back to the user's nav
    res.json(JSON.parse(data));
  });
});

// server launch
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
