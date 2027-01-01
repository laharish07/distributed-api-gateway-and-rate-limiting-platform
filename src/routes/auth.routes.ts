import { Router } from "express";
import { z } from "zod";
import { generateAccessToken } from "../utils/jwt.js";
import { validateBody } from "../middleware/validate.middleware.js";

const authRouter = Router();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

// Temporary mock users for development.
const users = [
  {
    id: "101",
    email: "rahul@example.com",
    password: "password123",
    role: "USER"
  },
  {
    id: "102",
    email: "priya@example.com",
    password: "admin123",
    role: "ADMIN"
  }
];

authRouter.post(
  "/login",
  validateBody(loginSchema),
  (req, res) => {
    const { email, password } = req.body as z.infer<typeof loginSchema>;

    const user = users.find(
      (item) =>
        item.email === email &&
        item.password === password
    );

    if (!user) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
      return;
    }

    const accessToken = generateAccessToken({
      userId: user.id,
      role: user.role
    });

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        accessToken,
        tokenType: "Bearer",
        expiresIn: "1h",
        user: {
          id: user.id,
          email: user.email,
          role: user.role
        }
      }
    });
  }
);

export default authRouter;