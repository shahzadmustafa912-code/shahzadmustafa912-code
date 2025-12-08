import React, { useState } from 'react';

const AddMemberModal = ({ 
  showAddMemberModal, 
  setShowAddMemberModal, 
  onAddMember 
}) => {
  const [newMemberEmail, setNewMemberEmail] = useState('');

  // Function to validate email format only
  const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // Function to handle adding new member with email
  const handleAddMember = () => {
    if (!newMemberEmail.trim()) {
      alert('Please enter an email address');
      return;
    }

    if (!isValidEmail(newMemberEmail)) {
      alert('Please enter a valid email address');
      return;
    }

    // Directly call onAddMember - NO VALIDATION
    onAddMember(newMemberEmail);
    setNewMemberEmail('');
  };

  const handleClose = () => {
    setShowAddMemberModal(false);
    setNewMemberEmail('');
  };

  if (!showAddMemberModal) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-2xl p-6 w-96">
        <h3 className="text-xl font-bold text-white mb-4">Add New Chat</h3>
        
        <div className="mb-4">
          <label className="block text-green-400 font-semibold mb-2">
            Email Address
          </label>
          <input
            type="email"
            value={newMemberEmail}
            onChange={(e) => setNewMemberEmail(e.target.value)}
            placeholder="Enter any email address"
            className="w-full bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 border border-gray-600"
          />
          <p className="text-gray-400 text-xs mt-1">
            Example: anyuser@gmail.com
          </p>
          <p className="text-green-400 text-xs mt-1">
            ✓ Chat will be created with any valid email
          </p>
        </div>

        <div className="flex gap-3 justify-end">
          <button
            onClick={handleClose}
            className="px-4 py-2 text-gray-400 hover:text-white transition-colors duration-200 rounded-lg border border-gray-600 hover:border-gray-500"
          >
            Cancel
          </button>
          <button
            onClick={handleAddMember}
            className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors duration-200"
          >
            Create Chat
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddMemberModal;