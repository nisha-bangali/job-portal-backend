const express = require("express");
const appRouter = express.Router();
const authMiddleware = require("../middleware/auth");
const { 
    applyForJob, 
    getUserApplications,
    getEmployerApplications,
    updateApplicationStatus,
    deleteApplication,
    saveJob,
    getSavedJobs,
    removeSavedJob,
    acceptApplication
} = require("../controllers/application.controller");
const upload = require("../middleware/uploadResume");

appRouter.post("/apply", authMiddleware,upload.single("resume"), applyForJob)
appRouter.get("/my-applications", authMiddleware, getUserApplications)
appRouter.get("/applications", authMiddleware, getEmployerApplications)
appRouter.put("/:applicationId/accept", authMiddleware, acceptApplication)
appRouter.put("/:id/status", authMiddleware, updateApplicationStatus)
appRouter.delete("/applications/:id", authMiddleware, deleteApplication)
appRouter.post("/save-job", authMiddleware, saveJob)
appRouter.get("/saved-jobs", authMiddleware, getSavedJobs)
appRouter.delete("/remove-saved-job", authMiddleware, removeSavedJob)

module.exports = appRouter