import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';

const ProfileSection = ({ user, onProfileUpdate, theme }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState("");
  const [about, setAbout] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef();

  // Default Image URL (Agar user ki apni image na ho)
  const defaultImage = "https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg";

  useEffect(() => {
    // Console mein check karein ke data kya aa raha hai
    console.log("👤 Profile Section User Data:", user);

    if (user) {
      setName(user.name || ""); 
      setAbout(user.about || "Hey there! I am using WhatsApp.");
      
      // Image ke liye multiple checks (profilePicture, pic, image, ya default)
      const userImage = user.profilePicture || user.pic || user.image;
      setImagePreview(userImage || defaultImage);
    }
  }, [user]);

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);

    const formData = new FormData();
    formData.append("file", file);

    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      
      const { data: uploadData } = await axios.post("http://localhost:5000/api/upload", formData, {
        headers: { 
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`
        }
      });

      if (uploadData.success) {
        await saveProfile(name, about, uploadData.url);
      }
    } catch (error) {
      console.error("Upload failed", error);
      alert("Image upload failed");
      setLoading(false);
    }
  };

  const saveProfile = async (newName, newAbout, newImage) => {
    try {
      setLoading(true);
      const config = { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } };
      
      const { data } = await axios.put("http://localhost:5000/api/user/profile", {
        name: newName,
        about: newAbout,
        image: newImage || imagePreview
      }, config);

      console.log("✅ Profile Updated:", data);
      onProfileUpdate(data);
      setIsEditing(false);
      setLoading(false);
    } catch (error) {
      console.error("Update failed", error);
      setLoading(false);
      alert("Failed to update profile");
    }
  };

  return (
    <div className={`flex-1 flex flex-col items-center justify-center p-8 ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100'}`}>
      <div className={`rounded-2xl p-8 max-w-md w-full shadow-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-white'}`}>
        <h2 className={`text-2xl font-bold mb-6 text-center ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>Profile</h2>
        
        {/* Profile Image */}
        <div className="flex justify-center mb-8 relative">
            <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-green-500 shadow-md bg-gray-300">
                <img 
                  src={imagePreview} 
                  onError={(e) => { e.target.src = defaultImage; }} // Agar image link toot jaye to default dikhaye
                  alt="Profile" 
                  className="w-full h-full object-cover"
                />
            </div>
            {isEditing && (
                <>
                    <button 
                        onClick={() => fileInputRef.current.click()}
                        className="absolute bottom-0 right-1/3 bg-gray-800 text-white p-2 rounded-full hover:bg-gray-600 border border-gray-600"
                    >
                        📷
                    </button>
                    <input type="file" ref={fileInputRef} onChange={handleImageChange} className="hidden" accept="image/*" />
                </>
            )}
        </div>

        <div className="space-y-6">
            {/* Name Input */}
            <div>
                <label className={`block text-sm font-bold mb-2 ${theme === 'dark' ? 'text-green-400' : 'text-gray-700'}`}>Name</label>
                <input 
                    type="text" 
                    value={name} 
                    onChange={(e) => setName(e.target.value)} 
                    disabled={!isEditing}
                    className={`w-full p-3 rounded-lg border focus:outline-none focus:ring-2 focus:ring-green-500 transition-all
                        ${theme === 'dark' 
                            ? 'bg-gray-600 text-white border-gray-500 placeholder-gray-400' 
                            : 'bg-gray-50 text-gray-900 border-gray-300'
                        }`}
                />
            </div>

            {/* About Input */}
            <div>
                <label className={`block text-sm font-bold mb-2 ${theme === 'dark' ? 'text-green-400' : 'text-gray-700'}`}>About</label>
                <textarea 
                    value={about} 
                    onChange={(e) => setAbout(e.target.value)} 
                    disabled={!isEditing}
                    rows="3"
                    className={`w-full p-3 rounded-lg border focus:outline-none focus:ring-2 focus:ring-green-500 transition-all
                        ${theme === 'dark' 
                            ? 'bg-gray-600 text-white border-gray-500 placeholder-gray-400' 
                            : 'bg-gray-50 text-gray-900 border-gray-300'
                        }`}
                />
            </div>

            {/* Buttons */}
            <div className="flex justify-end gap-3 mt-6">
                {!isEditing ? (
                    <button 
                        onClick={() => setIsEditing(true)} 
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg"
                    >
                        Edit Profile
                    </button>
                ) : (
                    <>
                        <button 
                            onClick={() => {
                                setIsEditing(false);
                                if(user) {
                                    setName(user.name || "");
                                    setAbout(user.about || "");
                                    setImagePreview(user.profilePicture || defaultImage);
                                }
                            }} 
                            className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-2 rounded-lg"
                        >
                            Cancel
                        </button>
                        <button 
                            onClick={() => saveProfile(name, about)} 
                            disabled={loading} 
                            className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg"
                        >
                            {loading ? "Saving..." : "Save Changes"}
                        </button>
                    </>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileSection;