import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IRoom extends Document {
  name: string;
  description?: string;
  members: Types.ObjectId[];
  admins: Types.ObjectId[];
  isPrivate: boolean;
  lastActivity: Date;
  createdAt: Date;
  updatedAt: Date;
}

const RoomSchema: Schema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    members: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    admins: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    isPrivate: {
      type: Boolean,
      default: false,
    },
    lastActivity: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

RoomSchema.methods.toJSON = function () {
  const roomObject = this.toObject();
  return roomObject;
};

export const Room: Model<IRoom> = mongoose.model<IRoom>("Room", RoomSchema);
