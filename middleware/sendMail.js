// const { transporter } = require("../config/nodemailer");

// const sendSelectionEmail = async (userEmail, jobTitle) => {
//   try {
//     await transporter.sendMail({
//       from: process.env.EMAIL_USER,
//       to: userEmail,
//       subject: `Congratulations! You're Selected for ${jobTitle}`,
//       html: `
//         <h2>Congratulations!</h2>
//         <p>You have been selected for the <b>${jobTitle}</b> role.</p>
//         <p>Our team will contact you shortly for next steps.</p>
//       `,
//     });
//     console.log("Email sent successfully");
//   } catch (err) {
//     console.error("Error sending email:", err);
//   }
// };


// module.exports = sendSelectionEmail

const transporter = require("../config/nodemailer");

const sendSelectionEmail = async (userEmail, jobTitle) => {
  try {
    const mailOptions = {
      from: `"Job Portal Team" <${process.env.EMAIL_USER}>`,
      to: userEmail,
  subject: `🎉 Congratulations! You've been shortlisted for the ${jobTitle} interview!`,
      html: `
        <div style="font-family:'Segoe UI',Arial,sans-serif; background:#f9fafb; padding:30px; border-radius:10px; max-width:600px; margin:auto; border:1px solid #e5e7eb;">
          <div style="text-align:center; margin-bottom:20px;">
            <h1 style="color:#2563eb; font-size:28px;">🎯 You're Shortlisted!</h1>
          </div>

          <div style="background:#fff; padding:20px; border-radius:8px;">
            <p style="font-size:16px; color:#111827; line-height:1.6;">
              Dear Candidate,
            </p>
            
            <p style="font-size:16px; color:#111827; line-height:1.6;">
              We’re excited to inform you that you have been <strong>shortlisted for an interview</strong> for the <strong>${jobTitle}</strong> position.
            </p>

            <p style="font-size:16px; color:#111827; line-height:1.6;">
              Our HR team will reach out to you soon with the <strong>interview date, time, and further details.</strong> Please keep an eye on your inbox and stay prepared!
            </p>

            <p style="font-size:16px; color:#111827; line-height:1.6;">
              Wishing you all the best for your upcoming interview. We look forward to meeting you soon!
            </p>

            <div style="text-align:center; margin-top:30px;">
              <a href="#" style="background-color:#2563eb; color:#fff; padding:12px 24px; border-radius:6px; text-decoration:none; font-size:16px; display:inline-block;">
                View Job Details
              </a>
            </div>
          </div>

          <div style="text-align:center; margin-top:25px; font-size:13px; color:#6b7280;">
            <p>Thank you for applying through <strong>Job Portal</strong>.</p>
            <p>© ${new Date().getFullYear()} Job Portal Inc. | All rights reserved.</p>
          </div>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log("📨 Selection email sent successfully to:", userEmail);
  } catch (err) {
    console.error("❌ Error sending email:", err.message);
  }
};

module.exports = sendSelectionEmail;
