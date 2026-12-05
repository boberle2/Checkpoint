
import { prisma } from "./database.js";

async function main() {
    console.log("Seed script started...");
  // Add genres
  const genres = await Promise.all([
    prisma.genres.upsert({
      where: { genre_name: "Strategy" },
      update: {},
      create: { genre_name: "Strategy" },
    }),
    prisma.genres.upsert({
      where: { genre_name: "RPG" },
      update: {},
      create: { genre_name: "RPG" },
    }),
    prisma.genres.upsert({
      where: { genre_name: "Simulation" },
      update: {},
      create: { genre_name: "Simulation" },
    }),
    prisma.genres.upsert({
      where: { genre_name: "Adventure" },
      update: {},
      create: { genre_name: "Adventure" },
    }),
  ]);

  // Add platforms
  const platforms = await Promise.all([
    prisma.platforms.upsert({
      where: { platform_name: "Nintendo GameCube" },
      update: {},
      create: { platform_name: "Nintendo GameCube" },
    }),
    prisma.platforms.upsert({
      where: { platform_name: "Game Boy Advance" },
      update: {},
      create: { platform_name: "Game Boy Advance" },
    }),
    prisma.platforms.upsert({
      where: { platform_name: "PC" },
      update: {},
      create: { platform_name: "PC" },
    }),
    prisma.platforms.upsert({
      where: { platform_name: "Nintendo Switch" },
      update: {},
      create: { platform_name: "Nintendo Switch" },
    }),
  ]);

  // Add games
  const games = [
    {
      game_id: 1,
      title: "Pikmin 2",
      genre_id: genres[0].genre_id,
      platform_id: platforms[0].platform_id,
      release_year: 2004,
    },
    {
      game_id: 2,
      title: "Pokemon Emerald",
      genre_id: genres[1].genre_id,
      platform_id: platforms[1].platform_id,
      release_year: 2004,
    },
    {
      game_id: 3,
      title: "Stardew Valley",
      genre_id: genres[2].genre_id,
      platform_id: platforms[2].platform_id,
      release_year: 2016,
    },
    {
      game_id: 4,
      title: "The Legend of Zelda: Breath of the Wild",
      genre_id: genres[3].genre_id,
      platform_id: platforms[3].platform_id,
      release_year: 2017,
    },
  ];

  for (const game of games) {
    await prisma.games.upsert({
      where: { game_id: game.game_id },
      update: game,
      create: game,
    });
  }

  console.log("Sample data added successfully!");
}

main()
  .catch((error) => {
    console.error("Error adding sample data:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
