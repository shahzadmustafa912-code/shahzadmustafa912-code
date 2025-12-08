import React, { useState, useRef } from 'react';
import { 
  FaUserPlus, 
  FaUsers,
  FaUser
} from 'react-icons/fa';

const NewChatDropdown = ({ 
  onShowIndividualModal, 
  onShowGroupModal,
  hasContacts 
}) => {
  const [showDropdown, setShowDropdown] = useState(false);
  
  // Handle click outside to close dropdown
  const dropdownRef = useRef(null);
  
  // Close dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Dropdown Trigger Button */}
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="p-3 text-gray-400 hover:text-green-500 hover:bg-gray-700 rounded-full transition-all duration-200"
        title="New Chat"
      >
        <FaUserPlus className="w-5 h-5" />
      </button>
      
      {/* Dropdown Menu */}
      {showDropdown && (
        <div className="absolute right-0 top-12 w-56 bg-gray-800 border border-gray-700 rounded-lg shadow-xl z-50">
          <div className="py-2">
            {/* New Individual Chat Option */}
            <button
              onClick={() => {
                if (onShowIndividualModal) {
                  onShowIndividualModal();
                }
                setShowDropdown(false);
              }}
              className="w-full text-left px-4 py-3 text-white hover:bg-gray-700 flex items-center gap-3 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center">
                <FaUser className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="font-medium text-sm">New Individual Chat</div>
                <div className="text-xs text-gray-400">Message a single person</div>
              </div>
            </button>
            
            {/* Divider */}
            <div className="border-t border-gray-700 my-1"></div>
            
            {/* New Group Option */}
            <button
              onClick={() => {
                if (hasContacts && onShowGroupModal) {
                  onShowGroupModal();
                }
                setShowDropdown(false);
              }}
              className={`w-full text-left px-4 py-3 flex items-center gap-3 transition-colors ${
                hasContacts 
                  ? 'text-white hover:bg-gray-700' 
                  : 'text-gray-400 cursor-not-allowed'
              }`}
              disabled={!hasContacts}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                hasContacts ? 'bg-green-500' : 'bg-gray-600'
              }`}>
                <FaUsers className="w-4 h-4 text-white" />
              </div>
              <div className="flex-1">
                <div className="font-medium text-sm">New Group</div>
                <div className="text-xs text-gray-400">Create a group chat</div>
              </div>
              {!hasContacts && (
                <span className="text-xs text-gray-400 bg-gray-700 px-2 py-1 rounded">
                  Add contacts first
                </span>
              )}
            </button>
          </div>
          
          {/* Footer */}
          <div className="border-t border-gray-700 px-4 py-2">
            <div className="text-xs text-gray-400">
              Start a new conversation
            </div>
          </div>
        </div>
      )}
      
      {/* Overlay when dropdown is open */}
      {showDropdown && (
        <div 
          className="fixed inset-0 z-40"
          onClick={() => setShowDropdown(false)}
        />
      )}
    </div>
  );
};

export default NewChatDropdown;