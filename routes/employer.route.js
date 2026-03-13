const express = require("express")
const employerRouter = express.Router()
const { 
    signupEmployer,
    loginEmployer,
    logoutEmployer,
    updateEmployerProfile,
    getEmployerProfile,
    deleteEmployer,
    getEmployerPostedJobs
 } = require("../controllers/employer.controller")
const authMiddleware = require("../middleware/auth")


employerRouter.post("/signup", signupEmployer)
employerRouter.post("/login", loginEmployer)
employerRouter.post("/logout",authMiddleware, logoutEmployer)
employerRouter.put("/profile",authMiddleware, updateEmployerProfile)
employerRouter.get("/profile",authMiddleware, getEmployerProfile)
employerRouter.delete("/delete",authMiddleware, deleteEmployer)
employerRouter.get("/", authMiddleware, getEmployerPostedJobs)


module.exports = employerRouter