const express = require("express");
const router = express.Router();
const multer = require("multer");
const cloudinary = require("../config/cloudinary");

// File Memory mein store karein
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

router.post("/upload", upload.single("file"), async (req, res) => {
  try {
    // 1. Check karein file aayi ya nahi
    if (!req.file) {
      console.log("❌ No file received in request");
      return res.status(400).json({ message: "No file provided" });
    }

    console.log(`📂 Processing File: ${req.file.originalname} | Type: ${req.file.mimetype}`);

    // 2. Resource Type Logic (Sabse Zaroori Hissa)
    let resourceType = "auto";
    
    if (req.file.mimetype.startsWith("image")) {
        resourceType = "image";
    } else if (req.file.mimetype.startsWith("video") || req.file.mimetype.startsWith("audio")) {
        // ⚠️ Cloudinary Audio ko Video treat karta hai
        resourceType = "video"; 
    } else {
        resourceType = "raw"; // PDF, Zip etc
    }

    console.log(`☁️ Uploading to Cloudinary as: ${resourceType}`);

    // 3. Upload Stream Promise
    const uploadToCloudinary = () => {
      return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { 
            folder: "whatsapp_clone_files",
            resource_type: resourceType 
          },
          (error, result) => {
            if (result) {
                resolve(result);
            } else {
                reject(error);
            }
          }
        );
        // Buffer right karein
        stream.write(req.file.buffer);
        stream.end();
      });
    };

    // Wait for upload
    const result = await uploadToCloudinary();

    console.log("✅ Cloudinary Upload Success:", result.secure_url);

    // 4. Frontend ko sahi type batayen
    let finalType = "file";
    if (req.file.mimetype.startsWith("image")) finalType = "image";
    else if (req.file.mimetype.startsWith("video")) finalType = "video";
    else if (req.file.mimetype.startsWith("audio")) finalType = "audio";

    res.json({
      success: true,
      url: result.secure_url,
      type: finalType, 
      name: req.file.originalname
    });

  } catch (error) {
    // 🛑 Agar Error aaye to Terminal mein ye print hoga
    console.error(" CLOUDINARY UPLOAD ERROR:", error);
    res.status(500).json({ 
        message: "Image upload failed", 
        error: error.message || "Unknown Error" 
    });
  }
});

module.exports = router;