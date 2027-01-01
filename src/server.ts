import app from "./app.js";
import { env } from "./config/env.js";

import { connectRedis } from "./config/redis.js";
import redisClient from "./config/redis.js";
import { generateApiKey } from "./services/api-key.service.js";

import {
  connectDatabase,
  disconnectDatabase
} from "./config/database.js";


const startServer = async () => {
  try {
    // Connect to Redis
    await connectRedis();

    // Connect to PostgreSQL
    await connectDatabase();

   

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

          await disconnectDatabase();
        } catch (shutdownError) {
          console.error("Shutdown error:", shutdownError);
          process.exitCode = 1;
        } finally {
          if (error) {
            console.error("Server shutdown error:", error);
            process.exitCode = 1;
          }
        }
      });
    };

    process.on("SIGINT", () => void shutdown("SIGINT"));
    process.on("SIGTERM", () => void shutdown("SIGTERM"));

  } catch (error) {
    console.error("Gateway startup failed:", error);

    if (redisClient.isOpen) {
      await redisClient.quit();
    }

    process.exitCode = 1;
  }
};

void startServer();