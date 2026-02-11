import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const { Schema } = mongoose;

const UserSchema = new Schema(
  {
    name: {
      type: String,
      trim: true,
      maxlength: 120
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      unique: true,
      sparse: true // allow multiple anonymous users without email
    },
    passwordHash: {
      type: String
    },
    isAnonymous: {
      type: Boolean,
      default: false
    },
    role: {
      type: String,
      enum: ["user", "citizen", "authority", "admin", "analyst"],
      default: "user",
      index: true
    },
    location: {
      city: { type: String, trim: true },
      state: { type: String, trim: true },
      pincode: { type: String, trim: true }
    },
    lastLoginAt: {
      type: Date
    },
    preferences: {
      language: { type: String, default: "en" },
      notificationsEnabled: { type: Boolean, default: true }
    }
  },
  {
    timestamps: true
  }
);

UserSchema.methods.comparePassword = async function comparePassword(plain) {
  if (!this.passwordHash) return false;
  return bcrypt.compare(plain, this.passwordHash);
};

export const User = mongoose.model("User", UserSchema);

