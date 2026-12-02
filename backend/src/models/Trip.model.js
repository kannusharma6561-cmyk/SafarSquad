import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    text: { type: String, required: true },
  },
  { timestamps: true }
);

const pollSchema = new mongoose.Schema({
  question: { type: String, required: true },
  options: [
    {
      text: { type: String, required: true },
      votes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    },
  ],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
});

const tripSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    destination: { type: String, required: true, trim: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    budgetPerPerson: { type: Number, required: true },
    maxSquadSize: { type: Number, required: true, min: 2 },
    
    vibeTag: {
  type: String,
  enum: ["Roadtrip", "Trekking", "Backpacking", "Weekend", "Weekend Getaway"],
  default: "Roadtrip",
},

    description: { type: String, required: true },
    host: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    status: {
      type: String,
      enum: ["open", "full", "completed"],
      default: "open",
    },
    messages: [messageSchema],
    polls: [pollSchema],
  },
  { timestamps: true }
);

export default mongoose.model("Trip", tripSchema);