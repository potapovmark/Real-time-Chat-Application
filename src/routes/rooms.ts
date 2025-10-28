import { Router, Request, Response } from "express";
import { Room } from "../models/Room";
import { authMiddleware, AuthRequest } from "../middleware/auth";

const router = Router();

router.use(authMiddleware);

router.get("/", async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId;

    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const rooms = await Room.find({
      $or: [{ isPrivate: false }, { members: userId }],
    })
      .populate("members", "username email")
      .populate("admins", "username email")
      .sort({ lastActivity: -1 });

    res.json(rooms);
  } catch (error: any) {
    console.error("Error fetching rooms:", error);
    res.status(500).json({ error: "Server error fetching rooms" });
  }
});

router.post("/", async (req: AuthRequest, res: Response) => {
  try {
    const { name, description, isPrivate } = req.body;
    const userId = req.userId;

    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    if (!name || name.trim().length === 0) {
      res.status(400).json({ error: "Room name is required" });
      return;
    }

    const room = new Room({
      name: name.trim(),
      description: description?.trim(),
      members: [userId],
      admins: [userId],
      isPrivate: isPrivate || false,
    });

    await room.save();

    await room.populate("members", "username email");
    await room.populate("admins", "username email");

    res.status(201).json(room);
  } catch (error: any) {
    console.error("Error creating room:", error);
    res.status(500).json({ error: "Server error creating room" });
  }
});

router.get("/:roomId/messages", async (req: AuthRequest, res: Response) => {
  try {
    const { roomId } = req.params;
    const userId = req.userId;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 50;
    const skip = (page - 1) * limit;

    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const room = await Room.findById(roomId);

    if (!room) {
      res.status(404).json({ error: "Room not found" });
      return;
    }

    if (room.isPrivate && !room.members.includes(userId as any)) {
      res.status(403).json({ error: "Access denied" });
      return;
    }

    const Message = (await import("../models/Message")).Message;

    const messages = await Message.find({ room: roomId })
      .populate("sender", "username email")
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip)
      .lean();

    const chronologicalMessages = messages.reverse();

    res.json(chronologicalMessages);
  } catch (error: any) {
    console.error("Error fetching messages:", error);
    res.status(500).json({ error: "Server error fetching messages" });
  }
});

export default router;
