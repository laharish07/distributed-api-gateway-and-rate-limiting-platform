import app from "./app.js";
import { env } from "./config/env.js";
import { connectRedis } from "./config/redis.js";
import redisClient from "./config/redis.js";

const startServer = async () => {
  try {
    await connectRedis();

    const server = app.listen(env.PORT, () => {
      console.log(`API Gateway running on port ${env.PORT}`);
    });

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