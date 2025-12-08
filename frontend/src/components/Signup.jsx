import React, { useState, useRef } from 'react';
import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
  timeout: 10000,
});

// Add response interceptor to handle HTML errors
API.interceptors.response.use(
  (response) => response,
  (error) => {
    const contentType = error.response?.headers?.['content-type'];
    if (contentType && contentType.includes('text/html')) {
      console.error('⚠️ Backend returned HTML instead of JSON. Server might have crashed.');
      error.isHtmlError = true;
    }
    return Promise.reject(error);
  }
);

const authAPI = {
  register: (data) => {
    if (data instanceof FormData) {
      return API.post('/auth/register', data);
    } else {
      return API.post('/auth/register', data, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
    }
  },
  login: (data) => API.post('/auth/login', data),
};

const Signup = ({ switchToLogin, onAuthSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    about: '',
    profilePicture: null
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const fileInputRef = useRef();

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    
    if (name === 'profilePicture' && files && files[0]) {
      const file = files[0];
      
      if (!file.type.startsWith('image/')) {
        setErrors({ ...errors, profilePicture: 'Please select an image file' });
        return;
      }
      
      if (file.size > 5 * 1024 * 1024) {
        setErrors({ ...errors, profilePicture: 'Image size should be less than 5MB' });
        return;
      }

      setFormData({
        ...formData,
        profilePicture: file
      });

      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
      
      if (errors.profilePicture) {
        setErrors({ ...errors, profilePicture: '' });
      }
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
      if (errors[name]) {
        setErrors({
          ...errors,
          [name]: ''
        });
      }
    }
  };

  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const removeProfilePicture = () => {
    setFormData({
      ...formData,
      profilePicture: null
    });
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name) {
      newErrors.name = 'Name is required';
    }
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formErrors = validateForm();
    
    if (Object.keys(formErrors).length === 0) {
      setIsLoading(true);
      
      try {
        console.log('🔄 Starting registration process...');

        // Create FormData for file upload
        const submitData = new FormData();
        submitData.append('name', formData.name.trim());
        submitData.append('email', formData.email.trim().toLowerCase());
        submitData.append('password', formData.password);
        submitData.append('confirmPassword', formData.confirmPassword);
        submitData.append('about', formData.about || 'Hey there! I am using WhatsApp.');
        
        if (formData.profilePicture) {
          submitData.append('profilePicture', formData.profilePicture);
        }

        console.log('📤 Sending POST request to /api/auth/register');
        
        const response = await authAPI.register(submitData);

        console.log('✅ Registration successful, response:', response.data);
        
        // --- FIX START ---
        // Backend se data extract karein
        const resData = response.data;
        const token = resData.token;

        // Logic: Agar 'user' object alag se hai to wo lo, nahi to pura response hi user hai
        // Ye isliye hai kyunki userController flat data bhej raha hai
        const user = resData.user ? resData.user : resData;

        // Safety check
        if (!user || (!user.name && !user.email)) {
             throw new Error("Backend response missing user details.");
        }
        // --- FIX END ---
        
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        
        console.log('✅ User registered successfully:', user.name);
        onAuthSuccess(user);
        
      } catch (error) {
        console.error('❌ SIGNUP ERROR DETAILS:');
        console.error('Error name:', error.name);
        console.error('Error message:', error.message);
        
        // Debug info if available
        if (error.response) {
            console.error('Response status:', error.response.status);
            console.error('Error response data:', error.response.data);
        }

        let errorMessage = 'Signup failed. Please try again.';

        if (error.isHtmlError) {
          errorMessage = 'Server error: Backend returned HTML instead of JSON. Check server logs for unhandled exceptions.';
        } else if (error.code === 'ECONNREFUSED') {
          errorMessage = 'Cannot connect to backend server. Please make sure the server is running on http://localhost:5000';
        } else if (error.code === 'NETWORK_ERROR') {
          errorMessage = 'Network error. Please check your internet connection and ensure the backend server is running.';
        } else if (error.response?.status === 500) {
          errorMessage = 'Server error (500). The backend encountered an unexpected error. Check server console for details.';
        } else if (error.response?.data?.message) {
          errorMessage = error.response.data.message;
        } else if (error.response?.data?.error) {
          errorMessage = error.response.data.error;
        } else if (error.message?.includes('Network Error')) {
          errorMessage = 'Network error: Cannot connect to backend server. Please make sure it is running on http://localhost:5000';
        }

        setErrors({ submit: errorMessage });
        alert('Registration Error:\n' + errorMessage);

      } finally {
        setIsLoading(false);
      }
    } else {
      setErrors(formErrors);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-500 to-green-700 flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="mb-4">
            <span className="text-4xl font-bold text-green-500 drop-shadow-sm">
              WhatsApp
            </span>
          </div>
          <h2 className="text-2xl font-semibold text-gray-800 mb-2">
            Create Your Account
          </h2>
          <p className="text-gray-600 text-sm">
            Sign up to start using WhatsApp Clone
          </p>
        </div>

        {/* Signup Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Profile Picture Upload */}
          <div className="flex flex-col items-center mb-4">
            <div className="relative">
              <div 
                onClick={handleImageClick}
                className="w-24 h-24 rounded-full border-2 border-dashed border-green-500 flex items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors duration-200 overflow-hidden bg-gray-100"
              >
                {imagePreview ? (
                  <img 
                    src={imagePreview} 
                    alt="Profile preview" 
                    className="w-full h-full object-cover rounded-full"
                  />
                ) : (
                  <div className="text-center text-green-500">
                    <svg className="w-8 h-8 mx-auto mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    <p className="text-xs">Add Photo</p>
                  </div>
                )}
              </div>
              
              {imagePreview && (
                <button
                  type="button"
                  onClick={removeProfilePicture}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600 transition-colors"
                >
                  ×
                </button>
              )}
              
              <input
                type="file"
                ref={fileInputRef}
                name="profilePicture"
                onChange={handleChange}
                accept="image/*"
                className="hidden"
              />
            </div>
            
            {errors.profilePicture && (
              <p className="mt-2 text-sm text-red-600 text-center">{errors.profilePicture}</p>
            )}
            
            <p className="text-xs text-gray-500 text-center mt-2">
              Click to add profile picture (optional)
            </p>
          </div>

          {/* Name Field */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
              Full Name
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 transition-all ${
                errors.name 
                  ? 'border-red-500 focus:ring-red-200' 
                  : 'border-gray-200 focus:border-green-500 focus:ring-green-500/20'
              }`}
              placeholder="Enter your full name"
              disabled={isLoading}
            />
            {errors.name && (
              <p className="mt-2 text-sm text-red-600">{errors.name}</p>
            )}
          </div>

          {/* Email Field */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 transition-all ${
                errors.email 
                  ? 'border-red-500 focus:ring-red-200' 
                  : 'border-gray-200 focus:border-green-500 focus:ring-green-500/20'
              }`}
              placeholder="Enter your email"
              disabled={isLoading}
            />
            {errors.email && (
              <p className="mt-2 text-sm text-red-600">{errors.email}</p>
            )}
          </div>

          {/* About Field */}
          <div>
            <label htmlFor="about" className="block text-sm font-medium text-gray-700 mb-2">
              About (Optional)
            </label>
            <textarea
              id="about"
              name="about"
              value={formData.about}
              onChange={handleChange}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all resize-none"
              placeholder="Tell something about yourself..."
              rows="2"
              maxLength="140"
              disabled={isLoading}
            />
            <div className="flex justify-between items-center mt-2">
              <span className="text-xs text-gray-500">
                {formData.about.length}/140 characters
              </span>
            </div>
          </div>

          {/* Password Field */}
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 transition-all pr-12 ${
                  errors.password 
                    ? 'border-red-500 focus:ring-red-200' 
                    : 'border-gray-200 focus:border-green-500 focus:ring-green-500/20'
                }`}
                placeholder="Create a password"
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={togglePasswordVisibility}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-green-500 transition-colors duration-200 focus:outline-none"
                disabled={isLoading}
              >
                {showPassword ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L6.59 6.59m9.02 9.02l3.83 3.83M15.536 15.536l3.83 3.83" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>
            {errors.password && (
              <p className="mt-2 text-sm text-red-600">{errors.password}</p>
            )}
          </div>

          {/* Confirm Password Field */}
          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
              Confirm Password
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 transition-all pr-12 ${
                  errors.confirmPassword 
                    ? 'border-red-500 focus:ring-red-200' 
                    : 'border-gray-200 focus:border-green-500 focus:ring-green-500/20'
                }`}
                placeholder="Confirm your password"
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={toggleConfirmPasswordVisibility}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-green-500 transition-colors duration-200 focus:outline-none"
                disabled={isLoading}
              >
                {showConfirmPassword ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L6.59 6.59m9.02 9.02l3.83 3.83M15.536 15.536l3.83 3.83" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="mt-2 text-sm text-red-600">{errors.confirmPassword}</p>
            )}
          </div>

          {/* Password Match Indicator */}
          {formData.password && formData.confirmPassword && (
            <div className={`p-3 rounded-lg text-sm font-medium ${
              formData.password === formData.confirmPassword 
                ? 'bg-green-50 text-green-700 border border-green-200' 
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}>
              {formData.password === formData.confirmPassword 
                ? '✓ Passwords match' 
                : '✗ Passwords do not match'
              }
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className={`w-full py-3 px-4 rounded-xl font-semibold transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 ${
              isLoading 
                ? 'bg-gray-400 text-gray-200 cursor-not-allowed' 
                : 'bg-green-500 text-white hover:bg-green-600'
            }`}
          >
            {isLoading ? (
              <div className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Creating Account...
              </div>
            ) : (
              'Create Account'
            )}
          </button>

          {/* Global Error Display */}
          {errors.submit && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-700 text-center">
                {errors.submit}
              </p>
            </div>
          )}
        </form>

        {/* Login Redirect */}
        <div className="mt-8 pt-6 border-t border-gray-200 text-center">
          <p className="text-gray-600 text-sm mb-3">
            Already have an account?
          </p>
          <button
            onClick={switchToLogin}
            disabled={isLoading}
            className={`w-full border-2 py-2 px-4 rounded-xl font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 ${
              isLoading
                ? 'border-gray-300 text-gray-400 cursor-not-allowed'
                : 'border-green-500 text-green-500 hover:bg-green-500 hover:text-white'
            }`}
          >
            Login to WhatsApp
          </button>
        </div>
      </div>
    </div>
  );
};

export default Signup;