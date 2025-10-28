import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { JWTPayload } from "../types";

export interface AuthRequest extends Request {
  userId?: string;
  username?: string;
  headers: Request['headers'] & {
    authorization?: string;
  };
}

export const generateToken = (userId: string, username: string): string => {
  const secret = process.env.JWT_SECRET || "your-secret-key";
  return jwt.sign({ userId, username }, secret, { expiresIn: "7d" });
};

export const verifyToken = (token: string): JWTPayload => {
  const secret = process.env.JWT_SECRET || "your-secret-key";
  return jwt.verify(token, secret) as JWTPayload;
};

export const authMiddleware = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({ error: "No token provided" });
      return;
    }

    const token = authHeader.substring(7);
    const decoded = verifyToken(token);

    req.userId = decoded.userId;
    req.username = decoded.username;

    next();
  } catch (error) {
    res.status(401).json({ error: "Invalid token" });
  }
};
