import React, { useState, useRef } from 'react';
import axios from 'axios';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import NewChatDropdown from './NewChatDropdown';
import AddMemberModal from './AddMemberModal';
import GroupModal from './GroupModal';

const ChatsSection = ({ 
  activeChat, 
  setActiveChat, 
  chats, 
  messages, 
  newMessage, 
  setNewMessage, 
  sendMessage,
  loading,
  user,
  theme,
  refreshChats,
  onFileUpload,    // Receive Prop
  onDeleteMessage, // Receive Prop
  onReact          // Receive Prop
}) => {
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [loadingChat, setLoadingChat] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Hidden File Input
  const fileInputRef = useRef(null);

  const getToken = () => localStorage.getItem("token");

  // Handlers
  const handleAttachmentClick = () => fileInputRef.current.click();
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      onFileUpload(file);
      e.target.value = "";
    }
  };

  // ... (Chat creation functions - No changes here)
  const handleCreateChat = async (email) => {
    if (!email) return;
    try {
      setLoadingChat(true);
      const config = { headers: { Authorization: `Bearer ${getToken()}` } };
      const { data: foundUsers } = await axios.get(`http://localhost:5000/api/user?search=${email}`, config);
      if (foundUsers.length === 0) { alert("User not found!"); setLoadingChat(false); return; }
      await axios.post(`http://localhost:5000/api/chat`, { userId: foundUsers[0]._id }, config);
      if (refreshChats) refreshChats();
      setShowAddMemberModal(false); setLoadingChat(false);
    } catch (error) { console.error(error); setLoadingChat(false); }
  };

  const getSender = (loggedUser, users) => {
    if (!users || users.length < 2) return "Unknown User";
    return users[0]._id === loggedUser._id ? users[1].name : users[0].name;
  };
  const getSenderPic = (loggedUser, users) => {
    if (!users || users.length < 2) return "";
    return users[0]._id === loggedUser._id ? users[1].profilePicture : users[0].profilePicture;
  };

  return (
    <>
      <input type="file" ref={fileInputRef} style={{ display: "none" }} onChange={handleFileChange} />

      {showAddMemberModal && (
        <AddMemberModal showAddMemberModal={showAddMemberModal} setShowAddMemberModal={setShowAddMemberModal} theme={theme} onAddMember={handleCreateChat} />
      )}
      {showGroupModal && (
        <GroupModal showCreateGroupModal={showGroupModal} setShowCreateGroupModal={setShowGroupModal} theme={theme} currentUser={user} onGroupCreated={() => { setShowGroupModal(false); if(refreshChats) refreshChats(); }} />
      )}

      <div className="flex h-full w-full">
        {/* Left Sidebar */}
        <div className={`w-80 border-r flex flex-col ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
          <div className={`p-4 border-b flex justify-between items-center ${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'}`}>
             <h2 className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>Chats</h2>
             <NewChatDropdown onShowIndividualModal={() => setShowAddMemberModal(true)} onShowGroupModal={() => setShowGroupModal(true)} hasContacts={true} />
          </div>
          <div className={`p-3 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
            <input type="text" placeholder="Search..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className={`w-full p-2 rounded-lg text-sm border ${theme === 'dark' ? 'bg-gray-700 text-white border-gray-600' : 'bg-gray-100 text-gray-900 border-gray-200'}`} />
          </div>
          <div className="flex-1 overflow-y-auto">
             {loadingChat && <div className="p-4 text-center text-green-500">Creating...</div>}
             {chats.filter(c => !searchQuery || (c.isGroupChat ? c.chatName : getSender(user, c.users)).toLowerCase().includes(searchQuery.toLowerCase())).map(chat => (
               <div key={chat._id} onClick={() => setActiveChat(chat)} className={`p-3 cursor-pointer flex items-center gap-3 hover:bg-gray-100 dark:hover:bg-gray-700 ${activeChat?._id === chat._id ? 'bg-green-100 dark:bg-green-900' : ''}`}>
                  <img src={chat.isGroupChat ? "https://icon-library.com/images/group-icon-png/group-icon-png-14.jpg" : getSenderPic(user, chat.users)} alt="avatar" className="w-12 h-12 rounded-full bg-gray-300 object-cover"/>
                  <div>
                      <h3 className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>{chat.isGroupChat ? chat.chatName : getSender(user, chat.users)}</h3>
                      {chat.latestMessage && <p className="text-xs text-gray-500 truncate">{chat.latestMessage.content}</p>}
                  </div>
               </div>
             ))}
          </div>
        </div>

        {/* Right Chat Window */}
        <div className={`flex-1 flex flex-col ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`}>
           {activeChat ? (
              <>
                <div className={`p-4 border-b flex items-center gap-3 ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'}`}>
                    <img src={activeChat.isGroupChat ? "https://icon-library.com/images/group-icon-png/group-icon-png-14.jpg" : getSenderPic(user, activeChat.users)} alt="avatar" className="w-10 h-10 rounded-full object-cover"/>
                    <h3 className={`font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>{activeChat.isGroupChat ? activeChat.chatName : getSender(user, activeChat.users)}</h3>
                </div>

                {loading ? <div className="flex-1 flex items-center justify-center">Loading...</div> : 
                    <MessageList 
                        messages={messages} 
                        currentUserId={user._id} 
                        theme={theme} 
                        onDeleteMessage={onDeleteMessage}
                        onReact={onReact} // Pass to List
                    />
                }

                <MessageInput 
                    newMessage={newMessage} 
                    setNewMessage={setNewMessage} 
                    sendMessage={sendMessage} 
                    theme={theme}
                    activeChatId={activeChat?._id}
                    onAttachmentClick={handleAttachmentClick}
                    onFileUpload={onFileUpload} // Pass to Input (for Mic)
                />
              </>
           ) : (
              <div className="flex-1 flex items-center justify-center text-gray-500">Select a chat to start messaging</div>
           )}
        </div>
      </div>
    </>
  );
};

export default ChatsSection;