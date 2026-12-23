
import { Router } from "express";
import { z } from "zod";
import { validateBody } from "../middleware/validate.middleware.js";

const demoRouter = Router();

const productSchema = z.object({
  name: z.string().min(1),
  price: z.number().positive()
});

demoRouter.post(
  "/",
  validateBody(productSchema),
  (req, res) => {
    res.status(201).json({
      success: true,
      message: "Product data validated successfully",
      data: req.body
    });
  }
);

export default demoRouter;
