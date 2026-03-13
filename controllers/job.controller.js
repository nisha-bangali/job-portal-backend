const Job = require("../models/job.model");
const Employer = require("../models/employer.model");
const main = require("../config/gemini");

// Create a Job
const createJob = async (req, res) => {
  try {
    const employerId = req.user._id; // from auth middleware (must be employer)
    if (req.role !== "employer") {
      return res.status(403).json({ message: "Only employers can post jobs." });
    }

    const job = new Job({
      ...req.body,
      employer: employerId,
      company: req.user.companyName, // automatically link employer's company
    });

    const savedJob = await job.save();

    // push job into employer's jobsPosted array
    await Employer.findByIdAndUpdate(employerId, {
      $push: { jobsPosted: savedJob._id },
    });

    res.status(201).json(savedJob);
  } catch (error) {
    console.error("Error creating job:", error.message);
    res.status(500).json({ message: "Server error while creating job." });
  }
};

// Get All Jobs
const getAllJobs = async (req, res) => {
  try {
    const jobs = await Job.find().populate("employer", "name companyName email");
    res.status(200).json(jobs);
  } catch (error) {
    console.error("Error fetching jobs:", error.message);
    res.status(500).json({ message: "Server error while fetching jobs." });
  }
};

// Get One Job by ID
const getOneJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate("employer", "name companyName email website employees industry logo");

    if (!job) {
      return res.status(404).json({ message: "Job not found." });
    }

    res.status(200).json(job);
  } catch (error) {
    console.error("Error fetching job:", error.message);
    res.status(500).json({ message: "Server error while fetching job." });
  }
};

// Update Job
const updateJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: "Job not found." });
    }

    // ensure only employer who posted the job can update it
    if (req.role !== "employer" || job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to update this job." });
    }

    const updatedJob = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true });

    res.status(200).json(updatedJob);
  } catch (error) {
    console.error("Error updating job:", error.message);
    res.status(500).json({ message: "Server error while updating job." });
  }
};

// Delete Job
const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: "Job not found." });
    }

    // ensure only employer who posted the job can delete it
    if (req.role !== "employer" || job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to delete this job." });
    }

    await Job.findByIdAndDelete(req.params.id);

    // remove job from employer's jobsPosted
    await Employer.findByIdAndUpdate(req.user._id, {
      $pull: { jobsPosted: job._id },
    });

    res.status(200).json({ message: "Job deleted successfully." });
  } catch (error) {
    console.error("Error deleting job:", error.message);
    res.status(500).json({ message: "Server error while deleting job." });
  }
};

// Search & Filter Jobs
const searchJobs = async (req, res) => {
  try {
    const { title, location, type, minSalary, maxSalary, experience, tags } = req.query;

    let query = {};

    // Title search (case-insensitive)
    if (title) {
      query.title = { $regex: title, $options: "i" };
    }

    // Location filter
    if (location) {
      query.location = { $regex: location, $options: "i" };
    }

    // Job type filter
    if (type) {
      query.type = type;
    }
    if (experience) {
      const experienceLevels = experience.split(",");
      // convert experience filter to min-max
      const expRanges = experienceLevels.map(level => {
        if (level === "1+ years") return { min: 1, max: 5 };
        if (level === "5+ years") return { min: 5, max: 10 };
        if (level === "10+ years") return { min: 10, max: 50 };
        return null;
      }).filter(Boolean);
      console.log("Experience Ranges:", expRanges);
      // Use aggregation to parse experience number from string
      query.$or = expRanges.map(range => ({
        $expr: {
          $and: [
            { $gte: [{ $toDouble: { $arrayElemAt: [{ $split: ["$experience", " "] }, 0] } }, range.min] },
            { $lte: [{ $toDouble: { $arrayElemAt: [{ $split: ["$experience", " "] }, 0] } }, range.max] }
          ]
        }
      }));
    }

    // Salary filter (assuming salary is stored like "$100,000 - $120,000")
    if (minSalary || maxSalary) {
      query.salary = { $exists: true, $ne: null }; // ensure salary exists
      // Note: Salary string ko number me parse karna hoga agar numeric filter chahiye
    }

    // Tags filter (array)
    if (tags) {
      query.tags = { $in: tags.split(",") }; // multiple tags comma separated
    }

    // Fetch jobs
    const jobs = await Job.find(query).sort({ createdAt: -1 });


    res.status(200).json(jobs);
  } catch (err) {
    console.error("Error searching jobs:", err.message);
    res.status(500).json({ message: "Server error while searching jobs" });
  }
};


const generateDescription = async (req, res) => {
  try {
    const { title, company, location, type } = req.body
    const prompt = `generate job description for the following role:
          - Job Title: ${title}
          - Company: ${company}
          - Location: ${location}
          - Job Type: ${type}`
          
    const description = await main(prompt + " generate a job description for this topic in simple text format")
    res.json({ success: true, description })
  } catch (error) {
    res.json({ success: false, message: error.message })

  }
}



module.exports = {
  createJob,
  getAllJobs,
  getOneJob,
  searchJobs,
  updateJob,
  deleteJob,
  generateDescription
};
