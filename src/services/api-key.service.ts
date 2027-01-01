import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

interface ApiKeyRecord {
  id: string;
  name: string;
  keyHash: string;
}

const apiKeys: ApiKeyRecord[] = [];

export const generateApiKey = (name: string) => {
  const rawKey = `gw_${randomBytes(32).toString("hex")}`;

  const keyHash = createHash("sha256")
    .update(rawKey)
    .digest("hex");

  const record: ApiKeyRecord = {
    id: randomBytes(12).toString("hex"),
    name,
    keyHash
  };

  apiKeys.push(record);

  // Return the raw key only once.
  return {
    id: record.id,
    name: record.name,
    apiKey: rawKey
  };
};

export const verifyApiKey = (rawKey: string): ApiKeyRecord | null => {
  const suppliedHash = createHash("sha256")
    .update(rawKey)
    .digest();

  const record = apiKeys.find((item) => {
    const storedHash = Buffer.from(item.keyHash, "hex");

    return (
      storedHash.length === suppliedHash.length &&
      timingSafeEqual(storedHash, suppliedHash)
    );
  });

  return record ?? null;
};