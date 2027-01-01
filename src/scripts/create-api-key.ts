import { generateApiKey } from "../services/api-key.service.js";
import { disconnectDatabase } from "../config/database.js";

const createKey = async () => {
  const name = process.argv[2];
  const validityDaysArg = process.argv[3];

  if (!name) {
    console.error(
      'Usage: npm run api-key:create -- "Client Name" [validityDays]'
    );
    process.exitCode = 1;
    return;
  }

  let expiresAt: Date | undefined;

  if (validityDaysArg !== undefined) {
    const validityDays = Number(validityDaysArg);

    if (
      !Number.isInteger(validityDays) ||
      validityDays <= 0
    ) {
      console.error("Validity days must be a positive integer.");
      process.exitCode = 1;
      return;
    }

    expiresAt = new Date(
      Date.now() + validityDays * 24 * 60 * 60 * 1000
    );
  }

  try {
    const result = await generateApiKey(name, expiresAt);

    console.log("\nAPI key created successfully!");
    console.log("ID:", result.id);
    console.log("Name:", result.name);
    console.log("API Key:", result.apiKey);
    console.log(
      "Expires:",
      result.expiresAt?.toISOString() ?? "Never"
    );

    console.log("\nStore this key securely. It will not be displayed again.");
  } catch (error) {
    console.error("Failed to create API key:", error);
    process.exitCode = 1;
  } finally {
    await disconnectDatabase();
  }
};

void createKey();