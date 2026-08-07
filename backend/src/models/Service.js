import mongoose from "mongoose";

const serviceSchema = new mongoose.Schema({
  _id: { type: String },
  name: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

export const Service = mongoose.model("Service", serviceSchema);
