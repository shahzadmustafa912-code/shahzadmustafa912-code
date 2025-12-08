const asyncHandler = require("express-async-handler");
const User = require("../models/User");
const generateToken = require("../config/generateToken");
const cloudinary = require("../config/cloudinary"); // Cloudinary import zaroori hai

// 1. Register User
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  let profilePictureUrl = "https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg";

  if (!name || !email || !password) {
    res.status(400);
    throw new Error("Please Enter all the Fields");
  }

  // Check if user exists
  const userExists = await User.findOne({ email });
  if (userExists) {
    res.status(400);
    throw new Error("User already exists");
  }

  // Image Upload Logic (Agar file frontend se aayi hai)
  if (req.file) {
    try {
      // Promise use karke stream upload handle karna
      const result = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: "whatsapp_profiles" },
          (error, result) => {
            if (result) resolve(result);
            else reject(error);
          }
        );
        stream.write(req.file.buffer);
        stream.end();
      });
      profilePictureUrl = result.secure_url;
    } catch (error) {
      console.error("Cloudinary Upload Error:", error);
      // Agar upload fail ho jaye to default image use hogi
    }
  }

  // Create User
  const user = await User.create({
    name,
    email,
    password,
    profilePicture: profilePictureUrl,
  });

  if (user) {
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      profilePicture: user.profilePicture,
      token: generateToken(user._id),
    });
  } else {
    res.status(400);
    throw new Error("Failed to Create the User");
  }
});

// 2. Login User
const authUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });

  if (user && (await user.matchPassword(password))) {
    // User ko online set karein (Optional)
    user.isOnline = true;
    await user.save();

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      profilePicture: user.profilePicture,
      about: user.about,
      token: generateToken(user._id),
    });
  } else {
    res.status(401);
    throw new Error("Invalid Email or Password");
  }
});

// 3. Search Users
const allUsers = asyncHandler(async (req, res) => {
  const keyword = req.query.search
    ? {
        $or: [
          { name: { $regex: req.query.search, $options: "i" } },
          { email: { $regex: req.query.search, $options: "i" } },
        ],
      }
    : {};

  // Logged in user ke alawa sabko dhundo
  const users = await User.find(keyword).find({ _id: { $ne: req.user._id } });
  res.send(users);
});

// 4. Update Profile
const updateProfile = asyncHandler(async (req, res) => {
  const { name, about, image } = req.body;
  const updatedUser = await User.findByIdAndUpdate(
    req.user._id,
    { name, about, profilePicture: image },
    { new: true }
  ).select("-password");
  
  if (!updatedUser) {
    res.status(404);
    throw new Error("User not found");
  }
  res.json(updatedUser);
});

module.exports = { registerUser, authUser, allUsers, updateProfile };