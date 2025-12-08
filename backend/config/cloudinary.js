const cloudinary = require("cloudinary").v2;
const dotenv = require("dotenv");

dotenv.config();

// Debugging ke liye check (Server start hone par console mein dikhega)
if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    console.error(" Error: Cloudinary Keys Missing in .env file!");
} else {
    console.log(" Cloudinary Configured with Cloud Name:", process.env.CLOUDINARY_CLOUD_NAME);
}

cloudinary.config({
  // Yahan values nahi, bas wo naam ayenge jo .env file mein hain
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME, 
  api_key: process.env.CLOUDINARY_API_KEY,       
  api_secret: process.env.CLOUDINARY_API_SECRET, 
});

module.exports = cloudinary;