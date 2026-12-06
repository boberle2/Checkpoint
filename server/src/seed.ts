
import { prisma } from "./database.js";

async function main() {
  console.log("Seed script started...");

  // Add genres
  const genreNames = [
    "Strategy",
    "RPG",
    "Simulation",
    "Adventure",
    "Platformer",
    "Racing",
    "Metroidvania",
    "Action",
    "Roguelike",
    "Visual Novel",
  ];

  const genreMap = new Map<string, number>();

  for (const name of genreNames) {
    const genre = await prisma.genres.upsert({
      where: { genre_name: name },
      update: {},
      create: { genre_name: name },
    });

    genreMap.set(name, genre.genre_id);
  }

  // Add platforms
  const platformNames = [
    "Nintendo GameCube",
    "Game Boy Advance",
    "PC",
    "Nintendo Switch",
    "NES",
    "SNES",
    "Nintendo 64",
    "Nintendo DS",
    "Wii",
    "Game Boy",
    "Game Boy Color",
    "Nintendo 3DS",
  ];

  const platformMap = new Map<string, number>();

  for (const name of platformNames) {
    const platform = await prisma.platforms.upsert({
      where: { platform_name: name },
      update: {},
      create: { platform_name: name },
    });

    platformMap.set(name, platform.platform_id);
  }

  // Add games
  const games = [
    // Original games
    {
      game_id: 1,
      title: "Pikmin 2",
      genre: "Strategy",
      platform: "Nintendo GameCube",
      release_year: 2004,
      online_rating: 90,
      image_filename: "pikmin-2.webp",
    },
    {
      game_id: 2,
      title: "Pokemon Emerald",
      genre: "RPG",
      platform: "Game Boy Advance",
      release_year: 2004,
      online_rating: 76,
      image_filename: "pokemon-emerald.webp",
    },
    {
      game_id: 3,
      title: "Stardew Valley",
      genre: "Simulation",
      platform: "PC",
      release_year: 2016,
      online_rating: 89,
      image_filename: "stardew-valley.webp",
    },
    {
      game_id: 4,
      title: "The Legend of Zelda: Breath of the Wild",
      genre: "Adventure",
      platform: "Nintendo Switch",
      release_year: 2017,
      online_rating: 97,
      image_filename: "breath-of-the-wild.webp",
    },

    // Mario games
    {
      game_id: 5,
      title: "Super Mario Bros.",
      genre: "Platformer",
      platform: "NES",
      release_year: 1985,
      online_rating: null,
      image_filename: "super-mario-bros.webp",
    },
    {
      game_id: 6,
      title: "Super Mario World",
      genre: "Platformer",
      platform: "SNES",
      release_year: 1990,
      online_rating: null,
      image_filename: "super-mario-world.webp",
    },
    {
      game_id: 7,
      title: "Super Mario 64",
      genre: "Platformer",
      platform: "Nintendo 64",
      release_year: 1996,
      online_rating: null,
      image_filename: "super-mario-64.webp",
    },
    {
      game_id: 8,
      title: "Mario Kart 64",
      genre: "Racing",
      platform: "Nintendo 64",
      release_year: 1996,
      online_rating: 83,
      image_filename: "mario-kart-64.webp",
    },
    {
      game_id: 9,
      title: "Super Mario Sunshine",
      genre: "Platformer",
      platform: "Nintendo GameCube",
      release_year: 2002,
      online_rating: 92,
      image_filename: "super-mario-sunshine.webp",
    },
    {
      game_id: 10,
      title: "New Super Mario Bros.",
      genre: "Platformer",
      platform: "Nintendo DS",
      release_year: 2006,
      online_rating: 89,
      image_filename: "new-super-mario-bros.webp",
    },
    {
      game_id: 11,
      title: "Super Mario Galaxy",
      genre: "Platformer",
      platform: "Wii",
      release_year: 2007,
      online_rating: 97,
      image_filename: "super-mario-galaxy.webp",
    },
    {
      game_id: 12,
      title: "Mario Kart Wii",
      genre: "Racing",
      platform: "Wii",
      release_year: 2008,
      online_rating: 82,
      image_filename: "mario-kart-wii.webp",
    },
    {
      game_id: 13,
      title: "Super Mario Odyssey",
      genre: "Platformer",
      platform: "Nintendo Switch",
      release_year: 2017,
      online_rating: 97,
      image_filename: "super-mario-odyssey.webp",
    },
    {
      game_id: 14,
      title: "Super Mario Bros. Wonder",
      genre: "Platformer",
      platform: "Nintendo Switch",
      release_year: 2023,
      online_rating: 92,
      image_filename: "super-mario-bros-wonder.webp",
    },

    // Pokemon games
    {
      game_id: 15,
      title: "Pokemon Red",
      genre: "RPG",
      platform: "Game Boy",
      release_year: 1996,
      online_rating: null,
      image_filename: "pokemon-red.webp",
    },
    {
      game_id: 16,
      title: "Pokemon Gold",
      genre: "RPG",
      platform: "Game Boy Color",
      release_year: 1999,
      online_rating: null,
      image_filename: "pokemon-gold.webp",
    },
    {
      game_id: 17,
      title: "Pokemon FireRed",
      genre: "RPG",
      platform: "Game Boy Advance",
      release_year: 2004,
      online_rating: 81,
      image_filename: "pokemon-firered.webp",
    },
    {
      game_id: 18,
      title: "Pokemon Platinum",
      genre: "RPG",
      platform: "Nintendo DS",
      release_year: 2008,
      online_rating: 83,
      image_filename: "pokemon-platinum.webp",
    },
    {
      game_id: 19,
      title: "Pokemon Black",
      genre: "RPG",
      platform: "Nintendo DS",
      release_year: 2010,
      online_rating: 87,
      image_filename: "pokemon-black.webp",
    },
    {
      game_id: 20,
      title: "Pokemon X",
      genre: "RPG",
      platform: "Nintendo 3DS",
      release_year: 2013,
      online_rating: 87,
      image_filename: "pokemon-x.webp",
    },
    {
      game_id: 21,
      title: "Pokemon Legends: Arceus",
      genre: "RPG",
      platform: "Nintendo Switch",
      release_year: 2022,
      online_rating: 83,
      image_filename: "pokemon-arceus.webp",
    },

    // Indie and PC games
    {
      game_id: 22,
      title: "Terraria",
      genre: "Adventure",
      platform: "PC",
      release_year: 2011,
      online_rating: 81,
      image_filename: "terraria.webp",
    },
    {
      game_id: 23,
      title: "Hollow Knight",
      genre: "Metroidvania",
      platform: "PC",
      release_year: 2017,
      online_rating: 90,
      image_filename: "hollow-knight.webp",
    },
    {
      game_id: 24,
      title: "Cuphead",
      genre: "Platformer",
      platform: "PC",
      release_year: 2017,
      online_rating: 86,
      image_filename: "cuphead.webp",
    },
    {
      game_id: 25,
      title: "Celeste",
      genre: "Platformer",
      platform: "PC",
      release_year: 2018,
      online_rating: 92,
      image_filename: "celeste.webp",
    },
    {
      game_id: 26,
      title: "Dead Cells",
      genre: "Roguelike",
      platform: "PC",
      release_year: 2018,
      online_rating: 89,
      image_filename: "dead-cells.webp",
    },
    {
      game_id: 27,
      title: "Slay the Spire",
      genre: "Strategy",
      platform: "PC",
      release_year: 2019,
      online_rating: 89,
      image_filename: "slay-the-spire.webp",
    },
    {
      game_id: 28,
      title: "Hades",
      genre: "Action",
      platform: "PC",
      release_year: 2020,
      online_rating: 93,
      image_filename: "hades.webp",
    },
    {
      game_id: 29,
      title: "Balatro",
      genre: "Strategy",
      platform: "PC",
      release_year: 2024,
      online_rating: 90,
      image_filename: "balatro.webp",
    },
    {
      game_id: 30,
      title: "Danganronpa 2: Goodbye Despair",
      genre: "Visual Novel",
      platform: "PC",
      release_year: 2016,
      online_rating: 81,
      image_filename: "danganronpa-2.webp",
    },
    {
      game_id: 31,
      title: "It Takes Two",
      genre: "Adventure",
      platform: "PC",
      release_year: 2021,
      online_rating: 88,
      image_filename: "it-takes-two.webp",
    },
    {
      game_id: 32,
      title: "Castle Crashers",
      genre: "Action",
      platform: "PC",
      release_year: 2008,
      online_rating: 82,
      image_filename: "castle-crashers.webp",
    },
  ];

  for (const game of games) {
    await prisma.games.upsert({
      where: { game_id: game.game_id },
      update: {
        title: game.title,
        genre_id: genreMap.get(game.genre)!,
        platform_id: platformMap.get(game.platform)!,
        release_year: game.release_year,
        online_rating: game.online_rating,
        image_filename: game.image_filename,
      },
      create: {
        game_id: game.game_id,
        title: game.title,
        genre_id: genreMap.get(game.genre)!,
        platform_id: platformMap.get(game.platform)!,
        release_year: game.release_year,
        online_rating: game.online_rating,
        image_filename: game.image_filename,
      },
    });
  }

  console.log(`${games.length} games added or updated successfully!`);
}

main()
  .catch((error) => {
    console.error("Error adding sample data:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
