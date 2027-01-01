import { createHash, randomBytes } from "node:crypto";
import { prisma } from "../config/database.js";

// Generate and persist an API key
export const generateApiKey = async (
  name: string,
  expiresAt?: Date
) => {
  const rawKey = `gw_${randomBytes(32).toString("hex")}`;

  const keyHash = createHash("sha256")
    .update(rawKey)
    .digest("hex");

  const record = await prisma.apiKey.create({
    data: {
      name,
      keyHash,
      expiresAt: expiresAt ?? null
    }
  });

  return {
    id: record.id,
    name: record.name,
    apiKey: rawKey,
    expiresAt: record.expiresAt
  };
};

// Verify an API key
export const verifyApiKey = async (rawKey: string) => {
  const keyHash = createHash("sha256")
    .update(rawKey)
    .digest("hex");

  const record = await prisma.apiKey.findUnique({
    where: { keyHash }
  });

  if (!record) return null;
  if (record.revokedAt !== null) return null;

  if (
    record.expiresAt !== null &&
    record.expiresAt <= new Date()
  ) {
    return null;
  }

  await prisma.apiKey.update({
    where: { id: record.id },
    data: { lastUsedAt: new Date() }
  });

  return {
    id: record.id,
    name: record.name
  };
};

// Revoke an API key
export const revokeApiKey = async (id: string) => {
  const record = await prisma.apiKey.findUnique({
    where: { id }
  });

  if (!record) {
    throw new Error("API key not found");
  }

  if (record.revokedAt !== null) {
    throw new Error("API key is already revoked");
  }

  return prisma.apiKey.update({
    where: { id },
    data: {
      revokedAt: new Date()
    }
  });
};