-- CreateTable
CREATE TABLE "ContactSettings" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "adminName" TEXT NOT NULL DEFAULT 'Bayside Admin',
    "facebookUrl" TEXT,
    "messengerUrl" TEXT,
    "phone" TEXT,
    "note" TEXT,
    "updatedAt" DATETIME NOT NULL
);
