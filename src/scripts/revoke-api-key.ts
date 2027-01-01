import { revokeApiKey } from "../services/api-key.service.js";
import { disconnectDatabase } from "../config/database.js";

const revokeKey = async () => {
  const id = process.argv[2];

  if (!id) {
    console.error(
      "Usage: npm run api-key:revoke -- <API_KEY_ID>"
    );
    process.exitCode = 1;
    return;
  }

  try {
    const record = await revokeApiKey(id);

    console.log("\nAPI key revoked successfully!");
    console.log("ID:", record.id);
    console.log("Name:", record.name);
    console.log("Revoked at:", record.revokedAt);
  } catch (error) {
    console.error(
      "Failed to revoke API key:",
      error instanceof Error ? error.message : error
    );
    process.exitCode = 1;
  } finally {
    await disconnectDatabase();
  }
};

void revokeKey();