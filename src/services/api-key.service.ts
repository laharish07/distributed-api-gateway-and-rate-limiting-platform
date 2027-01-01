import { createHash, randomBytes } from "node:crypto";
import { prisma } from "../config/database.js";

// Generate and persist a new API key
export const generateApiKey = async (name: string) => {
  const rawKey = `gw_${randomBytes(32).toString("hex")}`;

  const keyHash = createHash("sha256")
    .update(rawKey)
    .digest("hex");

  const record = await prisma.apiKey.create({
    data: {
      name,
      keyHash
    }
  });

  // Return the raw key only once.
  return {
    id: record.id,
    name: record.name,
    apiKey: rawKey
  };
};

// Verify an API key using its stored hash
export const verifyApiKey = async (rawKey: string) => {
  const keyHash = createHash("sha256")
    .update(rawKey)
    .digest("hex");

  const record = await prisma.apiKey.findUnique({
    where: {
      keyHash
    }
  });

  if (!record) {
    return null;
  }

  // Reject revoked keys
  if (record.revokedAt !== null) {
    return null;
  }

  // Reject expired keys
  if (record.expiresAt !== null && record.expiresAt <= new Date()) {
    return null;
  }

  // Update last-used timestamp
  await prisma.apiKey.update({
    where: {
      id: record.id
    },
    data: {
      lastUsedAt: new Date()
    }
  });

  return {
    id: record.id,
    name: record.name
  };
};