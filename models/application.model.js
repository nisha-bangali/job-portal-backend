const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    job: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true },

    // Resume & Cover Letter
    resume: { type: String }, // uploaded file path or URL
    coverLetter: { type: String },

    // Applicant Details
    experience: {
      type: String, // e.g., "2 years as Frontend Developer"
      required: false,
    },
    skills: {
      type: [String], // e.g., ["React", "Node.js", "MongoDB"]
      default: [],
    },
    education: {
      degree: { type: String }, // e.g., "BCA in Computer Science"
      institution: { type: String }, 
      yearOfPassing: { type: String },
    },
    portfolioLink: {
      type: String, // e.g., personal website or GitHub/Behance
    },
    linkedinProfile: {
      type: String, // e.g., LinkedIn profile URL
    },

    // Application Status
    status: {
      type: String,
      enum: ["Applied", "Reviewed", "Accepted", "Rejected"],
      default: "Applied",
    },

    // Employer Notes
    employerNotes: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Application", applicationSchema);
