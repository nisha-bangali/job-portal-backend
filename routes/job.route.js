const express = require('express');
const { createJob, 
    getAllJobs, 
    getOneJob, 
    updateJob,
    deleteJob,
    searchJobs,
    generateDescription
} = require('../controllers/job.controller');
const jobRouter = express.Router();
const authMiddleware = require("../middleware/auth");

jobRouter.post("/create",authMiddleware, createJob)
jobRouter.get('/search', searchJobs) // Placeholder for search functionality
jobRouter.get("/all", getAllJobs)
jobRouter.get("/:id", getOneJob)
jobRouter.put('/update/:id',authMiddleware, updateJob)
jobRouter.delete('/delete/:id',authMiddleware, deleteJob)
jobRouter.post("/generate-description", generateDescription)

module.exports = jobRouter