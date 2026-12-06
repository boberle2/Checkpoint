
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

// Get all games in the user's library
app.get("/library", async (req, res) => {
  try {
    const library = await prisma.usersGames.findMany({
      include: {
        game: {
          include: {
            genre: true,
            platform: true,
          },
        },
      },
    });

    res.json(library);
  } catch (error) {
    console.error("Error retrieving library:", error);

    res.status(500).json({
      message: "Failed to retrieve library",
    });
  }
});

// Add a game to the user's library
app.post("/library", async (req, res) => {
  try {
    const { game_id, status } = req.body;

    const validStatuses = [
      "Want to Play",
      "Playing",
      "Owned",
      "Completed",
    ];

    // Validate the request
    if (!Number.isInteger(game_id) || !validStatuses.includes(status)) {
      res.status(400).json({
        message: "Invalid game ID or status",
      });
      return;
    }

    // Save the game to the library
    const libraryEntry = await prisma.usersGames.create({
      data: {
        game_id,
        status,
      },
    });

    res.status(201).json(libraryEntry);
  } catch (error) {
    console.error("Error adding game to library:", error);

    res.status(500).json({
      message: "Could not add game to library. It may already be there.",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
