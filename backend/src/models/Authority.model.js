import mongoose from "mongoose";

const { Schema } = mongoose;

const AuthoritySchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    type: {
      type: String,
      enum: ["police", "municipal", "court", "ombudsman", "helpline", "commission", "consumer_forum", "judiciary", "other"],
      required: true,
      index: true
    },
    jurisdictionLevel: {
      type: String,
      enum: ["national", "state", "district", "city", "ward"],
      required: true
    },
    coverage: {
      state: { type: String, trim: true },
      district: { type: String, trim: true },
      city: { type: String, trim: true },
      ward: { type: String, trim: true }
    },
    issueCategoriesHandled: [
      {
        type: String,
        trim: true,
        index: true
      }
    ],
    contact: {
      phone: { type: String, trim: true },
      email: { type: String, trim: true },
      website: { type: String, trim: true },
      address: { type: String, trim: true }
    },
    avgResponseTimeHours: {
      type: Number,
      default: 72
    },
    escalationContacts: [
      {
        name: { type: String, trim: true },
        role: { type: String, trim: true },
        phone: { type: String, trim: true },
        email: { type: String, trim: true }
      }
    ],
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

AuthoritySchema.index(
  {
    "coverage.state": 1,
    "coverage.district": 1,
    "coverage.city": 1,
    "coverage.ward": 1
  },
  { name: "coverage_index" }
);

export const Authority = mongoose.model("Authority", AuthoritySchema);

