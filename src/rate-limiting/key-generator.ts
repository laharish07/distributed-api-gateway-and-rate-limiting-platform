import type { Request } from "express";
import type { AuthenticatedRequest } from "../middleware/auth.middleware.js";
import type { ApiKeyAuthenticatedRequest } from "../middleware/api-key.middleware.js";
import type { RateLimitKeyType } from "./types.js";

export const generateRateLimitKey = (
  req: Request,
  type: RateLimitKeyType,
  algorithm: string
): string => {
  let identifier: string;

  switch (type) {
    case "ip":
      identifier = req.ip ?? "unknown";
      break;

    case "user":
      identifier =
        (req as AuthenticatedRequest).user?.userId ?? "anonymous";
      break;

    case "api-key":
      identifier =
        (req as ApiKeyAuthenticatedRequest).apiClient?.id ?? "anonymous";
      break;
  }

  return `${algorithm}:${type}:${identifier}`;
};