const Resume = require("../models/resume.model");

// ✅ Corrected: Allow multiple resumes per user
exports.createResume = async (req, res) => {
  try {
    const { userId, title } = req.body;

    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    if (!title) {
      return res.status(400).json({ message: "Resume title is required" });
    }

    // Create a new resume (no restriction on number of resumes per user)
    const resume = await Resume.create({
      userId,
      title,
      ...req.body, // include other fields if sent
    });

    res.status(201).json({
      message: "Resume created successfully",
      resume,
    });
  } catch (error) {
    console.error("Error creating resume:", error);
    res.status(500).json({ message: "Server error", error });
  }
};


// 🔵 Get all resumes (Admin use or debugging)
exports.getAllResumes = async (req, res) => {
  try {
    const resumes = await Resume.find({userId: req.user._id}).sort({createdAt: -1}).populate("userId", "name email");
    
    if (!resumes || resumes.length === 0) {
      return res.status(404).json({ success: false, message: "No resumes found for this user" });
    }
    res.status(200).json({success: true ,resumes});
  } catch (error) {
    console.error("Error fetching resumes:", error);
    res.status(500).json({ message: "Server error", error });
  }
};

// 🟣 Get single resume by resumeId
exports.getResumeByUser = async (req, res) => {
  try {
    const { resumeId } = req.params;

    const resume = await Resume.findById(resumeId);

    if (!resume) {
      return res.status(404).json({ message: "Resume not found" });
    }

    res.status(200).json(resume);
  } catch (error) {
    console.error("Error fetching resume:", error);
    res.status(500).json({ message: "Server error", error });
  }
};


// 🟠 Update resume (full or partial)
exports.updateResume = async (req, res) => {
  try {
    const { resumeId } = req.params;

    const updatedResume = await Resume.findByIdAndUpdate(
      resumeId,
      { $set: req.body },
      { new: true } // return updated document
    );

    if (!updatedResume) {
      return res.status(404).json({ message: "Resume not found" });
    }

    res.status(200).json({
      message: "Resume updated successfully",
      resume: updatedResume,
    });
  } catch (error) {
    console.error("Error updating resume:", error);
    res.status(500).json({ message: "Server error", error });
  }
};


// 🔥 Delete resume by ID
exports.deleteResume = async (req, res) => {
  try {
    const { resumeId } = req.params;

    const deleted = await Resume.findByIdAndDelete(resumeId);

    if (!deleted) {
      return res.status(404).json({ message: "Resume not found" });
    }

    res.status(200).json({ message: "Resume deleted successfully" });
  } catch (error) {
    console.error("Error deleting resume:", error);
    res.status(500).json({ message: "Server error", error });
  }
};

// 🟢 Get Resume Progress (based on filled sections)
exports.getResumeProgress = async (req, res) => {
  try {
    const { userId } = req.params;
    const resume = await Resume.findOne({ userId });

    if (!resume) return res.status(404).json({ progress: 0 });

    let completed = 0;
    const totalSections = 8; // update if you add more sections

    if (resume.profileInfo?.fullName) completed++;
    if (resume.contactInfo?.email) completed++;
    if (resume.workExperience?.length) completed++;
    if (resume.education?.length) completed++;
    if (resume.skills?.length) completed++;
    if (resume.projects?.length) completed++;
    if (resume.certifications?.length) completed++;
    if (resume.languages?.length) completed++;

    const progress = Math.round((completed / totalSections) * 100);
    res.status(200).json({ progress });
  } catch (error) {
    console.error("Error calculating resume progress:", error);
    res.status(500).json({ message: "Server error", error });
  }
};
