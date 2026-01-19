import mongoose from "mongoose";

const RowSchema = new mongoose.Schema({
  name: String,
  totalSeats: Number,
  availableSeats: Number,
});

const SectionSchema = new mongoose.Schema({
  name: String,
  rows: [RowSchema],
});

const EventSchema = new mongoose.Schema({
  name: String,
  date: String,
  sections: [SectionSchema],
});

export default mongoose.model("Event", EventSchema);
