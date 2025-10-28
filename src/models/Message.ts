import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IReadReceipt {
  user: Types.ObjectId;
  readAt: Date;
}

export interface IMessage extends Document {
  content: string;
  sender: Types.ObjectId;
  room: Types.ObjectId;
  readBy: IReadReceipt[];
  edited: boolean;
  editedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ReadReceiptSchema: Schema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    readAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const MessageSchema: Schema = new Schema(
  {
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    sender: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    room: {
      type: Schema.Types.ObjectId,
      ref: "Room",
      required: true,
    },
    readBy: {
      type: [ReadReceiptSchema],
      default: [],
    },
    edited: {
      type: Boolean,
      default: false,
    },
    editedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

MessageSchema.methods.toJSON = function () {
  const messageObject = this.toObject();
  return messageObject;
};

export const Message: Model<IMessage> = mongoose.model<IMessage>(
  "Message",
  MessageSchema
);
