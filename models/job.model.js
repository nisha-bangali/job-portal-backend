const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  company: { type: String, required: true },
  location: { type: String, required: true },
  type: { type: String, enum: ["Full-time", "Part-time", "Internship", "Remote"], required: true },
  salary: { type: String },
  experience: { 
    type: String,
    default: "No prior experience required."
   },
  datePosted: { type: Date, default: Date.now },
  description: { type: String, required: true },
  requirements: [{ type: String }],
  tags: [{ type: String }],
  employer: { type: mongoose.Schema.Types.ObjectId, ref: "Employer", required: true },
  user: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    }]
}, { timestamps: true });

module.exports = mongoose.model("Job", jobSchema);
