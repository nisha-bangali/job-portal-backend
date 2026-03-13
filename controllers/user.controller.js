const User = require("../models/user.model");
const jwt = require("jsonwebtoken");

// Generate JWT
const generateToken = (userId) => {
  return jwt.sign({ id: userId, role: "user" }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

exports.signupUser = async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "User already exists" });
    }

    const user = await User.create({ name, email, password });

    const token = generateToken(user)
    res.cookie("jwtToken", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    }); 
    res.json({success:true, message:"User registered successfully", user, token });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


exports.loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email })
    if (!user) return res.status(401).json({ message: "Invalid email or password" });

    const isMatch = await user.matchPassword(password);
    if (!isMatch) return res.status(401).json({ message: "Invalid email or password" });

    const token = generateToken(user)
    // console.log(token);

    res.cookie('jwtToken', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production", // true only in HTTPS
      sameSite: "strict",
    });
    
    // res.json({
    //   _id: user._id,
    //   name: user.name,
    //   email: user.email,
    //   token: generateToken(user._id),
    // });
    res.json({success:true, message:"Login successfully", user, token });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getUserProfile = async (req, res) => {
  const user = await User.findById(req.user.id).select("-password"); // req.user.id from auth middleware
  if (user) {
       res.json({success:true, user})
  } else {
    res.status(404).json({ message: "User not found" });
  }
};


exports.updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.name = req.body.name || user.name;
    user.email = req.body.email || user.email;
    user.bio = req.body.bio || user.bio;
    if (req.body.password) user.password = req.body.password;

    // Handle profile image uploads
    if (req.file) {
      user.profileImage = `http://localhost:4000/public/uploads/profileImages/${req.file.filename}`;
    }

    const updatedUser = await user.save();

    res.json({
      success: true,
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error) { 
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};


exports.logoutUser = (req, res) => {
 res.clearCookie("jwtToken", {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  })
  res.json({ message: "Logged out successfully" });
}

exports.deleteUserAccount = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.user.id);
    res.clearCookie("jwtToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });
    res.json({ success: true, message: "User account deleted successfully" });
  }
  catch (error) {
    res.status(500).json({ message: error.message });
  }
}
