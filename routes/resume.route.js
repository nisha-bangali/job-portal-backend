const express = require("express");
const resumeRouter = express.Router();
const {
  createResume,
  getAllResumes,
  getResumeByUser,
  updateResume,
  deleteResume,
  getResumeProgress,
} = require("../controllers/resume.controller");
const authMiddleware  = require("../middleware/auth");

// Create new resume
resumeRouter.post("/", authMiddleware, createResume);

// Get all resumes (for admin or testing)
resumeRouter.get("/", authMiddleware, getAllResumes);

// Get single resume by userId
resumeRouter.get("/:resumeId", authMiddleware, getResumeByUser);

// Update resume by userId
resumeRouter.put("/:resumeId", authMiddleware, updateResume);

// Delete resume by userId
resumeRouter.delete("/:resumeId", authMiddleware, deleteResume);

// Get resume progress
resumeRouter.get("/:userId/progress", authMiddleware, getResumeProgress);

module.exports = resumeRouter;
