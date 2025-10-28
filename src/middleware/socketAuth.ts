import { Server, Socket } from "socket.io";
import { ExtendedError } from "socket.io/dist/namespace";
import { verifyToken } from "./auth";
import { AuthenticatedSocket } from "../types";

export const socketAuthMiddleware = (
  socket: any,
  next: (err?: ExtendedError) => void
): void => {
  try {
    const token = socket.handshake.auth.token;

    if (!token) {
      return next(new Error("Authentication error: No token provided"));
    }

    const decoded = verifyToken(token);

    socket.userId = decoded.userId;
    socket.username = decoded.username;

    next();
  } catch (error) {
    next(new Error("Authentication error: Invalid token"));
  }
};
