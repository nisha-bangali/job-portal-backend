const express = require("express")
const userRouter = express.Router()
const { 
    signupUser,
    loginUser,
    getUserProfile,
    updateUserProfile,
    logoutUser,
    deleteUserAccount,
 } = require("../controllers/user.controller")
const authMiddleware = require("../middleware/auth")
const upload = require("../middleware/profileUploader")


userRouter.post("/signup", signupUser)
userRouter.post("/login", loginUser)
userRouter.get("/profile",authMiddleware, getUserProfile)
userRouter.put("/profile",authMiddleware, upload.single("profileImage"), updateUserProfile)
userRouter.post("/logout",authMiddleware, logoutUser)
userRouter.delete("/delete-account",authMiddleware, deleteUserAccount)

module.exports = userRouter