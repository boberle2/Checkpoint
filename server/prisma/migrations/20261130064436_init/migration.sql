-- CreateTable
CREATE TABLE "Genres" (
    "genre_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "genre_name" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Platforms" (
    "platform_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "platform_name" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Games" (
    "game_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "title" TEXT NOT NULL,
    "genre_id" INTEGER NOT NULL,
    "platform_id" INTEGER NOT NULL,
    "release_year" INTEGER NOT NULL,
    "online_rating" REAL,
    CONSTRAINT "Games_genre_id_fkey" FOREIGN KEY ("genre_id") REFERENCES "Genres" ("genre_id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Games_platform_id_fkey" FOREIGN KEY ("platform_id") REFERENCES "Platforms" ("platform_id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "UsersGames" (
    "user_game_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "game_id" INTEGER NOT NULL,
    "status" TEXT NOT NULL,
    "hours_played" REAL NOT NULL DEFAULT 0,
    "user_rating" REAL,
    "notes" TEXT,
    CONSTRAINT "UsersGames_game_id_fkey" FOREIGN KEY ("game_id") REFERENCES "Games" ("game_id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Genres_genre_name_key" ON "Genres"("genre_name");

-- CreateIndex
CREATE UNIQUE INDEX "Platforms_platform_name_key" ON "Platforms"("platform_name");

-- CreateIndex
CREATE UNIQUE INDEX "UsersGames_game_id_key" ON "UsersGames"("game_id");
