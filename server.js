// const express = require('express');
// const dotenv = require("dotenv")
// const path = require("path")
// const cookiesParser = require("cookie-parser")
// // const cors = require("cors");
// const connectDB = require('./config/dbConnection');

import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import cookiesParser from 'cookie-parser';
import cors from 'cors';
import connectDB from './config/dbConnection.js';
import userRouter from './routes/user.route.js';
import employerRouter from './routes/employer.route.js';
import jobRouter from './routes/job.route.js';
import appRouter from './routes/application.route.js';
import resumeRouter from './routes/resume.route.js';


dotenv.config()
const PORT = process.env.PORT || 4000
const app = express()

//middleware
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
// app.use(express.static("public"))
app.use("/public/uploads", express.static("public/uploads"));

app.use(cookiesParser())
app.use(cors({ origin: "http://localhost:5173",credentials: true }));

await connectDB()

app.get("/", (req, res) => {
    res.send("API is running...")
})


//routes
app.use("/api/user", userRouter)
app.use("/api/employer", employerRouter)
app.use("/api/jobs", jobRouter)
app.use("/api/applications", appRouter)
app.use("/api/resume", resumeRouter)

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
})