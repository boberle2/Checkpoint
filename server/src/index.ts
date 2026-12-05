
import express from "express";
import { prisma } from "./database.js";

const app = express();
const PORT = 3000;

// Allows Express to read JSON request bodies
app.use(express.json());

// Test endpoint
app.get("/", (req, res) => {
  res.send("Checkpoint API is running!");
});

app.get("/db-check", async (req, res) => {
  try {
    const gameCount = await prisma.games.count();

    res.json({
      message: "Database connection successful!",
      gamesInDatabase: gameCount,
    });
  } catch (error) {
    console.error("Database connection failed:", error);
    res.status(500).json({
      message: "Database connection failed",
    });
  }
});

// Get all games
app.get("/games", async (req, res) => {
  try {
    const games = await prisma.games.findMany({
      include: {
        genre: true,
        platform: true,
      },
    });

    res.json(games);
  } catch (error) {
    console.error("Error retrieving games:", error);
    res.status(500).json({
      message: "Failed to retrieve games",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
