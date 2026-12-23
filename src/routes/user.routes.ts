import { Router } from "express";
import { createProxyMiddleware } from "http-proxy-middleware";
import { services } from "../config/services.js";

const userRouter = Router();

userRouter.use(
  "/",
  createProxyMiddleware({
    target: services.user.url,
    changeOrigin: true,
    pathRewrite: {
      "^/": "/users/"
    }
  })
);

export default userRouter;