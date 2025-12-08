import React, { useState, useEffect, useCallback, useRef } from 'react';
import io from 'socket.io-client';
import axios from 'axios';
import LeftNavbar from './LeftNavbar';
import ChatsSection from './ChatsSection';
import ProfileSection from './ProfileSection';
import SettingsSection from './SettingsSection'; 

const ENDPOINT = "http://localhost:5000";

const Chat = ({ user, onLogout, theme, toggleTheme }) => {
  const [activeNav, setActiveNav] = useState('chats');
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [socketConnected, setSocketConnected] = useState(false);
  const [loading, setLoading] = useState(false);

  // REFS (Real-time logic ke liye zaroori)
  const socket = useRef(null);
  const activeChatRef = useRef(null); 

  const getToken = () => localStorage.getItem("token");

  // Active chat ref ko state ke sath sync rakhein
  useEffect(() => {
    activeChatRef.current = activeChat;
  }, [activeChat]);

  // --------------------------------------------------------
  // 1. SOCKET SETUP & LISTENERS (Updated Logic)
  // --------------------------------------------------------
  useEffect(() => {
    socket.current = io(ENDPOINT);
    socket.current.emit("setup", user);
    socket.current.on("connected", () => setSocketConnected(true));

    // 📩 Message Receive Listener
    socket.current.on("message recieved", (newMessageRecieved) => {
      // Agar koi chat open nahi hai to return
      if (!activeChatRef.current) return;

      // ✅ FIX: IDs ko String mein convert kar ke compare karein
      // Taa ke agar ek Object hai aur ek String, tab bhi match ho jaye
      const currentChatId = String(activeChatRef.current._id);
      const incomingChatId = String(newMessageRecieved.chat._id);

      if (currentChatId === incomingChatId) {
        setMessages((prev) => [...prev, newMessageRecieved]);
      } else {
        // Optional: Yahan notification sound logic laga sakte hain
        console.log("Notification: Message received in background");
      }
    });

    // ❤️ Reaction Receive Listener
    socket.current.on("reaction recieved", ({ messageId, emoji, chatId }) => {
       // Yahan bhi ID match karein
       if (activeChatRef.current && String(activeChatRef.current._id) === String(chatId)) {
          setMessages((prevMessages) => 
            prevMessages.map((msg) => 
              msg._id === messageId ? { ...msg, reaction: emoji } : msg
            )
          );
       }
    });

    return () => {
      socket.current.disconnect();
    };
  }, [user]);

  // --------------------------------------------------------
  // 2. API CALLS
  // --------------------------------------------------------
  
  // Fetch All Chats (Sidebar)
  const fetchChats = useCallback(async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${getToken()}` } };
      const { data } = await axios.get(`${ENDPOINT}/api/chat`, config);
      setChats(data);
    } catch (error) {
      console.error("Error fetching chats:", error);
    }
  }, []);

  useEffect(() => {
    fetchChats();
  }, [activeNav, fetchChats]);

  // Fetch Messages (Chat Window)
  const fetchMessages = useCallback(async () => {
    if (!activeChat) return;
    try {
      setLoading(true);
      const config = { headers: { Authorization: `Bearer ${getToken()}` } };
      const { data } = await axios.get(`${ENDPOINT}/api/message/${activeChat._id}`, config);
      
      setMessages(data);
      setLoading(false);
      
      // Socket ko naye room mein join karwayen
      socket.current.emit("join chat", activeChat._id);
      
    } catch (error) {
      console.error("Error fetching messages:", error);
      setLoading(false);
    }
  }, [activeChat]);

  useEffect(() => {
    fetchMessages();
  }, [activeChat, fetchMessages]);

  // --------------------------------------------------------
  // 3. HANDLERS (Send, Upload, Delete, React)
  // --------------------------------------------------------

  // Send Text Message
  const sendMessage = async () => {
    if (newMessage.trim()) {
      try {
        const config = { headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` } };
        const { data } = await axios.post(`${ENDPOINT}/api/message`, {
          content: newMessage,
          chatId: activeChat._id,
          type: "text"
        }, config);

        setNewMessage(""); 
        socket.current.emit("new message", data);
        setMessages([...messages, data]);
      } catch (error) {
        console.error("Error sending message:", error);
      }
    }
  };

  // Upload Handler (Voice, Image, Video)
  const uploadFileHandler = async (file) => {
    if (!file || !activeChat) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      setLoading(true);
      const config = { headers: { "Content-Type": "multipart/form-data", Authorization: `Bearer ${getToken()}` } };
      
      // 1. Cloudinary Upload
      const { data: uploadData } = await axios.post(`${ENDPOINT}/api/upload`, formData, config);
      
      // 2. Send Message with URL
      const msgConfig = { headers: { Authorization: `Bearer ${getToken()}` } };
      const { data: msgData } = await axios.post(`${ENDPOINT}/api/message`, {
        content: uploadData.name || "Attachment", 
        chatId: activeChat._id,
        fileUrl: uploadData.url, 
        type: uploadData.type
      }, msgConfig);

      // 3. Update Socket & UI
      socket.current.emit("new message", msgData);
      setMessages([...messages, msgData]);
      setLoading(false);

    } catch (error) {
      console.error("File upload failed", error);
      setLoading(false);
      alert("File upload failed!");
    }
  };

  // Delete Message Handler
  const deleteMessageHandler = async (messageId) => {
    try {
        const config = { headers: { Authorization: `Bearer ${getToken()}` } };
        await axios.delete(`${ENDPOINT}/api/message/${messageId}`, config);
        setMessages(messages.filter((m) => m._id !== messageId));
    } catch (error) {
        console.error("Delete failed", error);
    }
  };

  // Reaction Handler
  const handleReaction = async (messageId, emoji) => {
    try {
        // Optimistic UI Update
        setMessages(messages.map(m => m._id === messageId ? { ...m, reaction: emoji } : m));

        const config = { headers: { Authorization: `Bearer ${getToken()}` } };
        await axios.put(`${ENDPOINT}/api/message/reaction`, { messageId, emoji }, config);

        socket.current.emit("new reaction", { 
            messageId, emoji, chatId: activeChat._id, userId: user._id 
        });

    } catch (error) {
        console.error("Reaction failed", error);
    }
  };

  const handleProfileUpdate = (updatedUser) => {
    localStorage.setItem("user", JSON.stringify(updatedUser));
    window.location.reload();
  };

  // --------------------------------------------------------
  // 4. RENDER
  // --------------------------------------------------------
  return (
    <div className={`flex h-screen ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
      <LeftNavbar
        activeNav={activeNav}
        setActiveNav={setActiveNav}
        user={user}
        isConnected={socketConnected}
        onLogout={onLogout}
        theme={theme}
        toggleTheme={toggleTheme}
      />
      
      {activeNav === 'chats' && (
        <ChatsSection
            activeChat={activeChat}
            setActiveChat={setActiveChat}
            chats={chats}
            messages={messages}
            newMessage={newMessage}
            setNewMessage={setNewMessage}
            sendMessage={sendMessage}
            loading={loading}
            user={user}
            theme={theme}
            refreshChats={fetchChats}
            // Passing Handlers
            onFileUpload={uploadFileHandler}
            onDeleteMessage={deleteMessageHandler}
            onReact={handleReaction}
        />
      )}

      {activeNav === 'profile' && (
          <ProfileSection user={user} onProfileUpdate={handleProfileUpdate} theme={theme} />
      )}
      
       {activeNav === 'settings' && (
          <SettingsSection user={user} theme={theme} />
       )}
    </div>
  );
};

export default Chat;