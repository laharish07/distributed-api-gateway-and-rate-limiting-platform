import { Router } from "express";
import { createProxyMiddleware } from "http-proxy-middleware";
import { services } from "../config/services.js";

const productRouter = Router();

productRouter.use(
  "/",
  createProxyMiddleware({
    target: services.product.url,
    changeOrigin: true,
    pathRewrite: {
      "^/": "/products/"
    }
  })
);

export default productRouter;