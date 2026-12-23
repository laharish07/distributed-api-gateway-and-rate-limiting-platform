import { Router } from "express";
import { createProxyMiddleware } from "http-proxy-middleware";
import { services } from "../config/services.js";

const orderRouter = Router();

orderRouter.use(
  "/",
  createProxyMiddleware({
    target: services.order.url,
    changeOrigin: true,
    pathRewrite: {
      "^/": "/orders/"
    }
  })
);

export default orderRouter;