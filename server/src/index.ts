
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

  if (
    error instanceof Error &&
    error.message.includes("Unique constraint failed")
  ) {
    res.status(409).json({
      message: "This game is already in your library.",
    });
    return;
  }

  res.status(500).json({
    message: "Could not add game to library.",
  });
  }
});

// Update a game in the user's library
app.put("/library/:id", async (req, res) => {
  try {
    const user_game_id = Number(req.params.id);
    const { status, hours_played, user_rating, notes } = req.body;

    const validStatuses = [
      "Want to Play",
      "Playing",
      "Owned",
      "Completed",
    ];

    // Validate the request
    if (
      !Number.isInteger(user_game_id) ||
      user_game_id <= 0 ||
      !validStatuses.includes(status) ||
      (hours_played !== undefined &&
        (typeof hours_played !== "number" || hours_played < 0)) ||
      (user_rating !== undefined &&
        user_rating !== null &&
        (typeof user_rating !== "number" ||
          user_rating < 0 ||
          user_rating > 10)) ||
      (notes !== undefined && typeof notes !== "string")
    ) {
      res.status(400).json({
        message: "Invalid library entry information.",
      });
      return;
    }

    const updatedEntry = await prisma.usersGames.update({
      where: { user_game_id },
      data: {
        status,
        hours_played,
        user_rating,
        notes,
      },
    });

    res.json(updatedEntry);
  } catch (error) {
    console.error("Error updating library entry:", error);

    res.status(500).json({
      message: "Could not update library entry.",
    });
  }
});

app.delete("/library/:id", async (req, res) => {
  try {
    const user_game_id = Number(req.params.id);

    if (!Number.isInteger(user_game_id) || user_game_id <= 0) {
      res.status(400).json({ message: "Invalid library entry ID." });
      return;
    }

    await prisma.usersGames.delete({
      where: { user_game_id },
    });

    res.json({ message: "Game removed from library." });
  } catch (error) {
    console.error("Error removing game from library:", error);
    res.status(500).json({ message: "Could not remove game from library." });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
