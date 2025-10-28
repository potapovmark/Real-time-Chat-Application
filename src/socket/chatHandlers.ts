import { Server } from "socket.io";
import { AuthenticatedSocket } from "../types";
import { User } from "../models/User";
import { Room } from "../models/Room";
import { Message } from "../models/Message";

export const setupSocketHandlers = (io: Server) => {
  io.on("connection", async (socket: AuthenticatedSocket) => {
    if (!socket.userId || !socket.username) {
      socket.disconnect();
      return;
    }

    try {
      const user = await User.findById(socket.userId);
      if (user) {
        user.isOnline = true;
        user.lastSeen = new Date();
        await user.save();
      }

      const rooms = await Room.find({
        $or: [{ isPrivate: false }, { members: socket.userId }],
      });

      for (const room of rooms) {
        socket.join(room._id.toString());
      }

      socket.broadcast.emit("user-online", {
        userId: socket.userId,
        username: socket.username,
      });
    } catch (error) {
      console.error("Error in connection setup:", error);
    }

    socket.on("send-message", async (data) => {
      try {
        const { content, roomId } = data;

        if (!content || !roomId) {
          socket.emit("error", { message: "Content and roomId are required" });
          return;
        }

        const room = await Room.findById(roomId);

        if (!room) {
          socket.emit("error", { message: "Room not found" });
          return;
        }

        if (room.isPrivate && !room.members.includes(socket.userId as any)) {
          socket.emit("error", { message: "Access denied" });
          return;
        }

        socket.join(roomId);

        const message = new Message({
          content,
          sender: socket.userId,
          room: roomId,
        });

        await message.save();

        room.lastActivity = new Date();
        await room.save();

        await message.populate("sender", "username email");

        io.to(roomId).emit("new-message", message);

        socket.emit("message-sent", { messageId: message._id });
      } catch (error) {
        console.error("Error sending message:", error);
        socket.emit("error", { message: "Error sending message" });
      }
    });

    socket.on("typing", async (data) => {
      try {
        const { roomId, isTyping } = data;

        if (!roomId) {
          return;
        }

        socket.to(roomId).emit("user-typing", {
          userId: socket.userId,
          username: socket.username,
          isTyping: isTyping !== false,
        });
      } catch (error) {
        console.error("Error in typing event:", error);
      }
    });

    socket.on("join-room", async (data) => {
      try {
        const { roomId } = data;

        if (!roomId) {
          socket.emit("error", { message: "roomId is required" });
          return;
        }

        const room = await Room.findById(roomId);

        if (!room) {
          socket.emit("error", { message: "Room not found" });
          return;
        }

        if (room.isPrivate && !room.members.includes(socket.userId as any)) {
          socket.emit("error", { message: "Access denied" });
          return;
        }

        socket.join(roomId);

        socket.to(roomId).emit("user-joined-room", {
          userId: socket.userId,
          username: socket.username,
          roomId,
        });

        socket.emit("joined-room", { roomId });
      } catch (error) {
        console.error("Error joining room:", error);
        socket.emit("error", { message: "Error joining room" });
      }
    });

    socket.on("leave-room", async (data) => {
      try {
        const { roomId } = data;

        if (!roomId) {
          return;
        }

        socket.leave(roomId);

        socket.to(roomId).emit("user-left-room", {
          userId: socket.userId,
          username: socket.username,
          roomId,
        });

        socket.emit("left-room", { roomId });
      } catch (error) {
        console.error("Error leaving room:", error);
      }
    });

    socket.on("message-read", async (data) => {
      try {
        const { messageId } = data;

        if (!messageId) {
          socket.emit("error", { message: "messageId is required" });
          return;
        }

        const message = await Message.findById(messageId);

        if (!message) {
          socket.emit("error", { message: "Message not found" });
          return;
        }

        const existingRead = message.readBy.find(
          (read) => read.user.toString() === socket.userId
        );

        if (!existingRead) {
          message.readBy.push({
            user: socket.userId as any,
            readAt: new Date(),
          });
          await message.save();

          io.to(message.room.toString()).emit("message-read", {
            messageId: message._id,
            user: {
              userId: socket.userId,
              username: socket.username,
            },
            readAt: new Date(),
          });
        }
      } catch (error) {
        console.error("Error marking message as read:", error);
        socket.emit("error", { message: "Error marking message as read" });
      }
    });

    socket.on("disconnect", async () => {
      try {
        const user = await User.findById(socket.userId);
        if (user) {
          user.isOnline = false;
          user.lastSeen = new Date();
          await user.save();
        }

        io.emit("user-offline", {
          userId: socket.userId,
          username: socket.username,
        });
      } catch (error) {
        console.error("Error in disconnect handler:", error);
      }
    });
  });
};
