import type { Request, Response, NextFunction } from "express";
import { verifyApiKey } from "../services/api-key.service.js";

export interface ApiKeyAuthenticatedRequest extends Request {
  apiClient?: {
    id: string;
    name: string;
  };
}

export const authenticateApiKey = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const apiKey = req.header("x-api-key");

  if (!apiKey) {
    res.status(401).json({
      success: false,
      message: "API key is missing"
    });
    return;
  }

  try {
    const record = await verifyApiKey(apiKey);

    if (!record) {
      res.status(401).json({
        success: false,
        message: "Invalid or expired API key"
      });
      return;
    }

    (req as ApiKeyAuthenticatedRequest).apiClient = {
      id: record.id,
      name: record.name
    };

    next();
  } catch (error) {
    next(error);
  }
};