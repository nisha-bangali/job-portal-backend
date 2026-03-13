const Employer = require("../models/employer.model");
const jwt = require("jsonwebtoken");

// Generate JWT
const generateToken = (employerId) => {
    return jwt.sign({ id: employerId, role: "employer" }, process.env.JWT_SECRET, { expiresIn: "7d" });
};


exports.signupEmployer = async (req, res) => {
    const { name, email, password, companyName, website, industry, employees, logo } = req.body;

    try {
        const employerExists = await Employer.findOne({ email });
        if (employerExists) {
            return res.status(400).json({ message: "Employer already exists" });
        }

        const employer = await Employer.create({
            name,
            email,
            password,
            companyName,
            website,
            industry,
            employees,
            logo,
        });
        const token = generateToken(employer)
        res.cookie("jwtToken", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
        });

        res.json({success:true, message: "Employer register successfully", employer, token})
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


exports.loginEmployer = async (req, res) => {
    const { email, password } = req.body;

    try {
        const employer = await Employer.findOne({ email });
        if (!employer) return res.status(401).json({ message: "Invalid email or password" });

        const isMatch = await employer.matchPassword(password);
        if (!isMatch) return res.status(401).json({ message: "Invalid email or password" });

        const token = generateToken(employer)
        res.cookie("jwtToken", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
        });
      
        res.json({success:true, message: "Employer login succesfully", employer, token})
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


exports.getEmployerProfile = async (req, res) => {
    const employer = await Employer.findById(req.user.id);
    if (employer) {
        res.json({success:true, employer})
    } else {
        res.status(404).json({ message: "Employer not found" });
    }
};



exports.updateEmployerProfile = async (req, res) => {
    const employer = await Employer.findById(req.user.id);
    if (employer) {
        // Update basic details
        employer.name = req.body.name || employer.name;
        employer.email = req.body.email || employer.email;
        employer.companyName = req.body.companyName || employer.companyName;
        employer.website = req.body.website || employer.website;
        employer.industry = req.body.industry || employer.industry;
        employer.employees = req.body.employees || employer.employees;
        employer.logo = req.body.logo || employer.logo;
        if (req.body.password) employer.password = req.body.password;

        const updatedEmployer = await employer.save();
        res.json({ success: true, data: {
            _id: updatedEmployer._id,
            name: updatedEmployer.name,
            email: updatedEmployer.email,
            companyName: updatedEmployer.companyName,
            website: updatedEmployer.website,
            industry: updatedEmployer.industry,
            employees: updatedEmployer.employees,
            logo: updatedEmployer.logo,
            jobsPosted: updatedEmployer.jobsPosted,
        }});
} else {
    res.status(404).json({ message: "Employer not found" });
}
};


exports.logoutEmployer = (req, res) => {
    res.clearCookie("jwtToken", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
    })
    res.json({ message: "Logged out successfully" });
}

exports.deleteEmployer = async (req, res) => {
    try {
        const employer = await Employer.findById(req.user.id);
        if (!employer) return res.status(404).json({ message: "Employer not found" });
       await employer.deleteOne()
        res.json({ success: true, message: "Employer deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
        console.error("Error deleting employer:", error);        
    }
}

exports.getEmployerPostedJobs = async (req, res) => {
    try {
        const employer = await Employer.findById(req.user.id).populate('jobsPosted');
        if (!employer) return res.status(404).json({ message: "Employer not found" });
        res.json({ success: true, jobs: employer.jobsPosted });
    }   
    catch (error) {
        res.status(500).json({ message: error.message });
    }
}