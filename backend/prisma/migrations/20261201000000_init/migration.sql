-- CreateTable
CREATE TABLE "User" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "ism" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "parol" TEXT NOT NULL,
    "rol" TEXT NOT NULL DEFAULT 'USER',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Brend" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nom" TEXT NOT NULL,
    "davlat" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Mashina" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nom" TEXT NOT NULL,
    "yil" INTEGER NOT NULL,
    "yoqilgi" TEXT NOT NULL,
    "narx" INTEGER NOT NULL,
    "rasm" TEXT NOT NULL,
    "brendId" INTEGER NOT NULL,
    CONSTRAINT "Mashina_brendId_fkey" FOREIGN KEY ("brendId") REFERENCES "Brend" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Texnik" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nom" TEXT NOT NULL,
    "qiymat" TEXT NOT NULL,
    "mashinaId" INTEGER NOT NULL,
    CONSTRAINT "Texnik_mashinaId_fkey" FOREIGN KEY ("mashinaId") REFERENCES "Mashina" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Sevimli" (
    "userId" INTEGER NOT NULL,
    "mashinaId" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY ("userId", "mashinaId"),
    CONSTRAINT "Sevimli_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Sevimli_mashinaId_fkey" FOREIGN KEY ("mashinaId") REFERENCES "Mashina" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Ariza" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "ism" TEXT NOT NULL,
    "telefon" TEXT NOT NULL,
    "holat" TEXT NOT NULL DEFAULT 'YANGI',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" INTEGER,
    "mashinaId" INTEGER,
    CONSTRAINT "Ariza_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Ariza_mashinaId_fkey" FOREIGN KEY ("mashinaId") REFERENCES "Mashina" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Brend_nom_key" ON "Brend"("nom");

-- CreateIndex
CREATE INDEX "Mashina_brendId_idx" ON "Mashina"("brendId");

-- CreateIndex
CREATE INDEX "Texnik_mashinaId_idx" ON "Texnik"("mashinaId");
