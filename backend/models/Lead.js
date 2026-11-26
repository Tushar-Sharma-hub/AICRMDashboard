import mongoose from "mongoose";

export const LEAD_STATUSES = ["New", "Qualified", "Proposal", "Won", "Lost"];
export const LEAD_PRIORITIES = ["Low", "Medium", "High"];
export const LEAD_SOURCES = [
  "Website",
  "Referral",
  "Cold Outreach",
  "Social",
  "Event",
  "Other",
];

// index: true meaning =>
// An index in MongoDB is a data structure that stores the values of one or more fields to make queries faster. 
// Instead of scanning every document, MongoDB uses the index to directly locate matching records, similar to an index in a book. 
// For example, if email has index: true, then User.findOne({ email: 'tushar@gmail.com' }) quickly finds the user without checking every document.

const leadSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true, //index : true means we can retrive the data fastly by owner
    },

    name: {
      type: String,
      required: [true, "Lead name is required"],
      trim: true,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
    },

    phone: {
      type: String,
      trim: true,
      default: "",
    },

    company: {
      type: String,
      trim: true,
      default: "",
    },

    status: {
      type: String,
      enum: LEAD_STATUSES,
      default: "New",
      index: true,
    },

    priority: {
      type: String,
      enum: LEAD_PRIORITIES,
      default: "Medium",
    },

    source: {
      type: String,
      enum: LEAD_SOURCES,
      default: "Other",
    },

    value: {
      type: Number,
      default: 0,
      min: 0,
    },

    notes: {
      type: String,
      default: "",
    },

    tags: [
      {
        type: String,
        trim: true,
      },
    ],

    aiSummary: {
      type: String,
      default: "",
    },

    aiRiskScore: {
      type: Number,
      default: null,
    },

    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

leadSchema.index({ owner: 1, updatedAt: -1, _id: -1 });
leadSchema.index({ owner: 1, status: 1, updatedAt: -1, _id: -1 });
leadSchema.index({ owner: 1, name: 1, _id: 1 });
leadSchema.index({ owner: 1, value: 1, _id: 1 });
leadSchema.index({ owner: 1, order: 1, createdAt: -1, _id: -1 });

export const Lead = mongoose.model("Lead", leadSchema);