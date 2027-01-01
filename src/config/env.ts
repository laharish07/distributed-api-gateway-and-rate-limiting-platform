
import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().default("1h"),
  DATABASE_URL: z.string().url(),

  PORT: z.coerce.number().int().positive().default(3000)
});

export const env = envSchema.parse(process.env);
