const sendSelectionEmail = require("../middleware/sendMail");
const Application = require("../models/application.model");
const Job = require("../models/job.model");
const User = require("../models/user.model");


// ✅ Apply for a Job (Updated)
const applyForJob = async (req, res) => {
  try {
    // Only users (not employers/admins) can apply
    if (req.role !== "user") {
      return res.status(403).json({ message: "Only users can apply for jobs." });
    }

    const {
      jobId,
      coverLetter,
      experience,
      skills,
      education,
      portfolioLink,
      linkedinProfile,
    } = req.body;

    // Resume file path (if uploaded)
    let resumePath = null;
    if (req.file) {
      resumePath = `http://localhost:4000/public/uploads/resumes/${req.file.filename}`;
    }

    // Check if job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: "Job not found." });
    }

    // Prevent duplicate applications
    const existingApplication = await Application.findOne({
      user: req.user._id,
      job: jobId,
    });
    if (existingApplication) {
      return res.status(400).json({ message: "You have already applied for this job." });
    }

    // ✅ Create new Application
    const application = new Application({
      user: req.user._id,
      job: jobId,
      resume: resumePath,
      coverLetter,
      experience,
      skills: Array.isArray(skills)
        ? skills
        : typeof skills === "string"
          ? skills.split(",").map((s) => s.trim())
          : [],
      education: {
        degree: education?.degree,
        institution: education?.institution,
        yearOfPassing: education?.yearOfPassing,
      },
      portfolioLink,
      linkedinProfile,
    });

    const savedApp = await application.save();

    // ✅ Update user’s applied jobs
    await User.findByIdAndUpdate(
      req.user._id,
      { $push: { appliedJobs: savedApp._id } },
      { new: true }
    );

    res.status(201).json({
      message: "Application submitted successfully.",
      application: savedApp,
    });
  } catch (error) {
    console.error("❌ Error applying for job:", error.message);
    res.status(500).json({ message: "Server error while applying for job." });
  }
};



// Get all applications of a specific user
const getUserApplications = async (req, res) => {
  try {
    if (req.role !== "user") {
      return res.status(403).json({ message: "Only users can view their applications." });
    }

    const applications = await Application.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .populate("job", "title company location type salary");

    res.status(200).json(applications);
  } catch (error) {
    console.error("Error fetching user applications:", error.message);
    res.status(500).json({ message: "Server error while fetching applications." });
  }
};

// Get all applications for jobs posted by an employer
const getEmployerApplications = async (req, res) => {
  try {
    if (req.role !== "employer") {
      return res.status(403).json({ message: "Only employers can view applications." });
    }

    // find jobs posted by this employer
    const jobs = await Job.find({ employer: req.user._id }).select("_id");
    const jobIds = jobs.map((job) => job._id);

    const applications = await Application.find({ job: { $in: jobIds } })
      .sort({ createdAt: -1 })
      .populate("user", "name email")
      .populate("job", "title location type");

    res.status(200).json(applications);
  } catch (error) {
    console.error("Error fetching employer applications:", error.message);
    res.status(500).json({ message: "Server error while fetching applications." });
  }
};


// ✅ 2. Update Application Status (manual - employer controlled)
const updateApplicationStatus = async (req, res) => {
  try {
    if (req.role !== "employer") {
      return res.status(403).json({ message: "Only employers can update applications." });
    }

    const { id } = req.params;
    const { status } = req.body;

    const application = await Application.findById(id).populate("job user");

    if (!application) {
      return res.status(404).json({ message: "Application not found." });
    }

    // Ensure the employer owns the job
    if (application.job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to update this application." });
    }

    application.status = status || application.status;
    const updatedApp = await application.save();

    // Optional: if accepted, send email
    if (status === "Accepted") {
      await sendSelectionEmail(application.user.email, application.job.title);
    }

    res.status(200).json({
      message: "Application status updated successfully.",
      application: updatedApp,
    });
  } catch (error) {
    console.error("❌ Error updating application status:", error.message);
    res.status(500).json({ message: "Server error while updating status." });
  }
};


// User can withdraw/delete their application
const deleteApplication = async (req, res) => {
  try {
    if (req.role !== "user") {
      return res.status(403).json({ message: "Only users can delete applications." });
    }

    const { applicationId } = req.params;
    const application = await Application.findById(applicationId);

    if (!application) {
      return res.status(404).json({ message: "Application not found." });
    }

    if (application.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to delete this application." });
    }

    await Application.findByIdAndDelete(applicationId);

    res.status(200).json({ message: "Application deleted successfully." });
  } catch (error) {
    console.error("Error deleting application:", error.message);
    res.status(500).json({ message: "Server error while deleting application." });
  }
};

// Save a job (wishlist)
const saveJob = async (req, res) => {
  try {
    const { jobId } = req.body;

    if (req.role !== "user") {
      return res.status(403).json({ message: "Only users can save jobs." });
    }

    // Check job exists
    const job = await Job.findById(jobId);
    console.log("Job to be saved:", job);

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    const user = await User.findById(req.user._id);
    console.log("User saving the job:", user);


    // Prevent duplicate save
    if (user.savedJobs.includes(jobId)) {
      return res.status(400).json({ message: "Job already saved" });
    }
    console.log("Saving job to user's savedJobs", user.savedJobs);

    user.savedJobs.push(jobId);
    await user.save();

    res.status(200).json({
      message: "Job saved successfully",
      savedJobs: user.savedJobs,
    });
  } catch (err) {
    console.error("Save Job Error:", err.message);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

const getSavedJobs = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate("savedJobs");

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    res.status(200).json(user.savedJobs); // ✅ Return only saved jobs
  } catch (err) {
    console.error("Get Saved Jobs Error:", err.message);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Remove a saved job
const removeSavedJob = async (req, res) => {
  try {
    const { jobId } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $pull: { savedJobs: jobId } },
      { new: true }
    ).populate("savedJobs");

    res.status(200).json({
      message: "Job removed from saved jobs",
      savedJobs: user.savedJobs,
    });
  } catch (err) {
    console.error("Remove Saved Job Error:", err.message);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};


// ✅ 1. Accept Application (auto-email)
const acceptApplication = async (req, res) => {
  try {
    const { applicationId } = req.params;

    const application = await Application.findByIdAndUpdate(
      applicationId,
      { status: "Accepted" },
      { new: true }
    ).populate("user job");

    if (!application) {
      return res.status(404).json({ message: "Application not found." });
    }

    // Send email to selected user
    await sendSelectionEmail(application.user.email, application.job.title);

    res.status(200).json({
      message: "Application accepted and email sent successfully.",
      application,
    });
  } catch (error) {
    console.error("❌ Error accepting application:", error.message);
    res.status(500).json({ message: "Server error while accepting application." });
  }
};


module.exports = {
  applyForJob,
  getUserApplications,
  getEmployerApplications,
  updateApplicationStatus,
  deleteApplication,
  saveJob,
  getSavedJobs,
  removeSavedJob,
  acceptApplication
};

