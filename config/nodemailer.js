// const nodemailer = require("nodemailer");

// const transporter = nodemailer.createTransport({
//   service: "gmail",
//   auth: {
//     user: process.env.EMAIL_USER,
//     pass: process.env.EMAIL_PASS,
//   },
// });

// module.exports = transporter


const nodemailer = require("nodemailer");
require("dotenv").config();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER, // your gmail
    pass: process.env.EMAIL_PASS, // your Gmail App Password
  },
});

transporter.verify((error, success) => {
  if (error) {
    console.error("❌ Mailer connection error:", error);
  } else {
    console.log("✅ Mailer ready to send emails");
  }
});

module.exports = transporter;
