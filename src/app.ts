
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
import { fixedWindowRateLimiter } from "./middleware/fixed-window.middleware.js";
import { slidingWindowLogRateLimiter } from "./middleware/sliding-window-log.middleware.js";
import {
  slidingWindowCounterRateLimiter
} from "./middleware/sliding-window-counter.middleware.js";
import {
  tokenBucketRateLimiter
} from "./middleware/token-bucket.middleware.js";

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(pinoHttp());

app.use("/health", healthRouter);
app.use(
  "/api/demo",
  fixedWindowRateLimiter({
    limit: 5,
    windowMs: 60_000
  }),
  demoRouter
);
app.use(
  "/api/products",
  slidingWindowLogRateLimiter({
    limit: 5,
    windowMs: 60_000
  }),
  productRouter
);
app.use(
  "/api/orders",
  slidingWindowCounterRateLimiter({
    limit: 10,
    windowMs: 60_000
  }),
  orderRouter
);
app.use(
  "/api/users",
  tokenBucketRateLimiter({
    capacity: 10,
    refillRate: 2
  }),
  userRouter
);

// Handle unknown routes
app.use(notFoundHandler);

// Handle application errors
app.use(errorHandler);

export default app;
