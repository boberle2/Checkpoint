
import express from "express";

const app = express();
const PORT = 3000;

// Allows Express to read JSON request bodies
app.use(express.json());

// Test endpoint
app.get("/", (req, res) => {
  res.send("Checkpoint API is running!");
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
