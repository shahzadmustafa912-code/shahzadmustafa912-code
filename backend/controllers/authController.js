const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// AUTHENTICATE MIDDLEWARE
exports.authenticate = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'No token, authorization denied' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret123");
    const user = await User.findById(decoded.id).select('-password');
    
    if (!user) {
      return res.status(401).json({ message: 'Token is not valid' });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Token is not valid' });
  }
};

// REGISTER - Handle FormData with file upload
exports.register = async (req, res) => {
  try {
    const { email, password, confirmPassword, about, name } = req.body;

    console.log('📧 Registration attempt for:', email);
    console.log('🔑 Password length:', password ? password.length : 'No password');

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already registered" });
    }

    // Check password match
    if (password !== confirmPassword) {
      return res.status(400).json({ message: "Passwords do not match" });
    }

    // Handle profile picture - convert to Base64 if exists
    let profilePictureUrl = null;
    if (req.file) {
      profilePictureUrl = 'data:' + req.file.mimetype + ';base64,' + req.file.buffer.toString('base64');
      console.log('🖼️ Profile picture converted to Base64');
    }

    // Create user - password will be auto-hashed by User model pre-save hook
    const newUser = await User.create({
      email,
      password: password, // Just pass plain password - model handles hashing
      name: name || email.split('@')[0],
      about: about || 'Hey there! I am using WhatsApp.',
      profilePicture: profilePictureUrl,
      isOnline: true,
    });

    console.log('✅ User created successfully:', newUser.email);

    // Generate token for immediate login
    const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET || "secret123", { expiresIn: "7d" });

    res.status(201).json({ 
      message: "User registered successfully",
      token,
      user: {
        id: newUser._id,
        email: newUser.email,
        name: newUser.name,
        profilePicture: newUser.profilePicture,
        about: newUser.about,
        isOnline: newUser.isOnline,
      }
    });

  } catch (error) {
    console.error("❌ Register error:", error);
    res.status(500).json({ message: "Server error: " + error.message });
  }
};

// LOGIN - Handle JSON data (no file upload)
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log('🔐 Login attempt for:', email);
    console.log('🔑 Provided password length:', password ? password.length : 'No password');

    // Find user (case insensitive)
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    
    if (!user) {
      console.log('❌ User not found:', email);
      return res.status(400).json({ message: "Invalid credentials" });
    }

    console.log('✅ User found:', user.email);
    console.log('🔑 Stored password hash length:', user.password ? user.password.length : 'No password hash');

    // Compare passwords
    const isMatch = await bcrypt.compare(password, user.password);
    console.log('🔑 Password match result:', isMatch);

    if (!isMatch) {
      console.log('❌ Password does not match for user:', email);
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // Update user online status
    user.isOnline = true;
    await user.save();

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || "secret123", { expiresIn: "7d" });

    console.log('✅ Login successful for:', email);

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        profilePicture: user.profilePicture,
        about: user.about,
        isOnline: user.isOnline,
      },
    });
  } catch (error) {
    console.error("❌ Login error:", error);
    res.status(500).json({ message: "Server error: " + error.message });
  }
};