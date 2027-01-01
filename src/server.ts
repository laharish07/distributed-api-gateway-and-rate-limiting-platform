import app from "./app.js";
import { env } from "./config/env.js";
import { connectRedis } from "./config/redis.js";
import redisClient from "./config/redis.js";
import { generateApiKey } from "./services/api-key.service.js";

const startServer = async () => {
  try {
    // Connect to Redis
    await connectRedis();

    // Generate a temporary development API key
    const developmentKey = generateApiKey("Development Client");

    console.log("Development API Key:", developmentKey.apiKey);

    // Start API Gateway
    const server = app.listen(env.PORT, () => {
      console.log(`API Gateway running on port ${env.PORT}`);
    });

    // Graceful shutdown
    const shutdown = async (signal: string) => {
      console.log(`${signal} received. Shutting down...`);

      server.close(async (error) => {
        try {
          if (redisClient.isOpen) {
            await redisClient.quit();
          }
        } finally {
          process.exitCode = error ? 1 : 0;
        }
      });
    };

    process.on("SIGINT", () => void shutdown("SIGINT"));
    process.on("SIGTERM", () => void shutdown("SIGTERM"));

  } catch (error) {
    console.error("Gateway startup failed:", error);
    process.exitCode = 1;
  }
};

void startServer();