
import express from "express";
import cors from "cors";
import helmet from "helmet";
import {pinoHttp} from "pino-http";

import healthRouter from "./routes/health.routes.js";
import { notFoundHandler } from "./middleware/not-found.middleware.js";
import { errorHandler } from "./middleware/error.middleware.js";
import demoRouter from "./routes/demo.routes.js";
import productRouter from "./routes/product.routes.js";
import orderRouter from "./routes/order.routes.js";
import userRouter from "./routes/user.routes.js";
import { createRateLimiter } from "./rate-limiting/rate-limiter.factory.js";
import { rateLimitPolicies } from "./config/rate-limit-policies.js";
import { authenticate } from "./middleware/auth.middleware.js";
import authRouter from "./routes/auth.routes.js";
import { authenticateApiKey } from "./middleware/api-key.middleware.js";

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(pinoHttp());

app.use("/health", healthRouter);
app.use(
  "/api/demo",
  createRateLimiter(rateLimitPolicies.demo),
  demoRouter
);

app.use(
  "/api/products",
  createRateLimiter(rateLimitPolicies.products),
  productRouter
);

app.use(
  "/api/orders",
  authenticate,
  createRateLimiter(rateLimitPolicies.orders),
  orderRouter
);

app.use(
  "/api/users",
  authenticateApiKey,
  createRateLimiter(rateLimitPolicies.users),
  userRouter
);

app.use("/api/auth", authRouter);
// Handle unknown routes
app.use(notFoundHandler);

// Handle application errors
app.use(errorHandler);

export default app;
