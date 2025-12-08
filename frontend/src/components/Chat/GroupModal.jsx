import React, { useState } from 'react';

const GroupModal = ({ 
  showCreateGroupModal, 
  setShowCreateGroupModal, 
  availableContacts, 
  onCreateGroup,
  currentUser 
}) => {
  const [groupName, setGroupName] = useState('');
  const [selectedMembers, setSelectedMembers] = useState([]);

  // Function to toggle member selection for group
  const toggleMemberSelection = (contact) => {
    if (selectedMembers.find(member => member.id === contact.id)) {
      setSelectedMembers(selectedMembers.filter(member => member.id !== contact.id));
    } else {
      setSelectedMembers([...selectedMembers, contact]);
    }
  };

  // Function to remove selected member from group
  const removeSelectedMember = (memberId) => {
    setSelectedMembers(selectedMembers.filter(member => member.id !== memberId));
  };

  // Function to handle creating new group
  const handleCreateGroup = () => {
    if (!groupName.trim()) {
      alert('Please enter a group name');
      return;
    }

    if (selectedMembers.length === 0) {
      alert('Please select at least one member for the group');
      return;
    }

    onCreateGroup(groupName, selectedMembers);
    
    // Reset form
    setGroupName('');
    setSelectedMembers([]);
  };

  const handleClose = () => {
    setShowCreateGroupModal(false);
    setGroupName('');
    setSelectedMembers([]);
  };

  if (!showCreateGroupModal) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-2xl p-6 w-96 max-h-[80vh] overflow-y-auto">
        <h3 className="text-xl font-bold text-white mb-4">Create New Group</h3>
        
        {/* Group Name Input */}
        <div className="mb-4">
          <label className="block text-green-400 font-semibold mb-2">
            Group Name
          </label>
          <input
            type="text"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            placeholder="Enter group name"
            className="w-full bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 border border-gray-600"
          />
        </div>

        {/* Current User (Admin) */}
        <div className="mb-4 p-3 bg-gray-700 rounded-lg">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center">
              {currentUser?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="flex-1">
              <div className="text-white font-medium">{currentUser?.name || 'You'} (Admin)</div>
              <div className="text-gray-400 text-sm">Group Admin</div>
            </div>
          </div>
        </div>

        {/* Selected Members */}
        {selectedMembers.length > 0 && (
          <div className="mb-4">
            <label className="block text-green-400 font-semibold mb-2">
              Selected Members ({selectedMembers.length})
            </label>
            <div className="flex flex-wrap gap-2">
              {selectedMembers.map(member => (
                <div key={member.id} className="flex items-center gap-2 bg-green-500 text-white px-3 py-1 rounded-full text-sm">
                  <span>{member.name}</span>
                  <button
                    onClick={() => removeSelectedMember(member.id)}
                    className="hover:text-gray-200 text-lg"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Available Contacts */}
        <div className="mb-4">
          <label className="block text-green-400 font-semibold mb-2">
            Select Members {availableContacts.length > 0 && `(${availableContacts.length} available)`}
          </label>
          {availableContacts.length === 0 ? (
            <div className="text-center text-gray-400 py-4 border border-gray-600 rounded-lg">
              <svg className="w-12 h-12 mx-auto mb-2 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
              </svg>
              <p className="mb-2">No contacts available</p>
              <p className="text-sm">Create individual chats first to add members to groups</p>
            </div>
          ) : (
            <div className="max-h-48 overflow-y-auto border border-gray-600 rounded-lg">
              {availableContacts.map(contact => (
                <div
                  key={contact.id}
                  className={`flex items-center gap-3 p-3 cursor-pointer hover:bg-gray-700 ${
                    selectedMembers.find(member => member.id === contact.id) ? 'bg-green-500 bg-opacity-20' : ''
                  }`}
                  onClick={() => toggleMemberSelection(contact)}
                >
                  <input
                    type="checkbox"
                    checked={!!selectedMembers.find(member => member.id === contact.id)}
                    onChange={() => {}}
                    className="w-4 h-4 text-green-500 bg-gray-700 border-gray-600 rounded focus:ring-green-500"
                  />
                  <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center">
                    {contact.name?.charAt(0)?.toUpperCase() || contact.email?.charAt(0)?.toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <div className="text-white font-medium">{contact.name || contact.email}</div>
                    <div className="text-gray-400 text-sm">{contact.email}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-3 justify-end">
          <button
            onClick={handleClose}
            className="px-4 py-2 text-gray-400 hover:text-white transition-colors duration-200 rounded-lg border border-gray-600 hover:border-gray-500"
          >
            Cancel
          </button>
          <button
            onClick={handleCreateGroup}
            disabled={availableContacts.length === 0 || selectedMembers.length === 0}
            className={`px-4 py-2 rounded-lg transition-colors duration-200 ${
              availableContacts.length === 0 || selectedMembers.length === 0
                ? 'bg-gray-600 text-gray-400 cursor-not-allowed' 
                : 'bg-green-500 text-white hover:bg-green-600'
            }`}
          >
            Create Group
          </button>
        </div>
      </div>
    </div>
  );
};

export default GroupModal;