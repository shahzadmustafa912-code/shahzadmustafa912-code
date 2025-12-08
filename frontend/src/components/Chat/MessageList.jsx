import React, { useEffect, useRef } from 'react';

const MessageList = ({ messages, currentUserId, theme, onDeleteMessage, onReact }) => {
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // 🎵 CUSTOM AUDIO PLAYER COMPONENT (Voice Note ke liye)
  const AudioPlayer = ({ src }) => {
    return (
      <div className="min-w-[200px] mt-1">
        <audio 
          controls 
          controlsList="nodownload" 
          className="w-full h-8 rounded-lg"
          preload="metadata"
        >
          <source src={src} type="audio/webm" />
          <source src={src} type="audio/mp4" />
          <source src={src} type="audio/mpeg" />
          Your browser does not support the audio element.
        </audio>
      </div>
    );
  };

  // Helper: Content Render Logic
  const renderMessageContent = (msg) => {
    if (!msg.type || msg.type === "text") return <p className="text-sm">{msg.content}</p>;
    
    if (msg.type === "image") {
      return (
        <div className="mb-1">
          <img src={msg.fileUrl} alt="attachment" className="max-w-xs rounded-lg border border-gray-200" />
          {msg.content !== "Attachment" && <p className="text-xs mt-1 opacity-75">{msg.content}</p>}
        </div>
      );
    }
    
    if (msg.type === "video") {
      return (
        <div className="mb-1">
          <video controls className="max-w-xs rounded-lg border border-gray-200" style={{ maxHeight: '200px' }}>
            <source src={msg.fileUrl} />
            Your browser does not support the video tag.
          </video>
        </div>
      );
    }

    if (msg.type === "audio") {
      return <AudioPlayer src={msg.fileUrl} />;
    }

    return (
      <a href={msg.fileUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 bg-gray-100 p-2 rounded text-blue-600 hover:underline">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
        <span className="text-sm truncate max-w-[200px]">{msg.content}</span>
      </a>
    );
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-20">
      {messages.map((m, i) => {
        const isMyMessage = m.sender._id === currentUserId || m.sender === currentUserId;
        
        return (
          <div key={m._id || i} className={`flex ${isMyMessage ? 'justify-end' : 'justify-start'} group relative mb-6`}>
            
            {/* 🛠️ ACTION MENU (Reactions + Delete) */}
            <div className={`absolute -top-8 ${isMyMessage ? 'right-0' : 'left-0'} opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 bg-white dark:bg-gray-800 shadow-xl rounded-full px-3 py-1.5 border border-gray-200 dark:border-gray-600 z-10`}>
              
              {/* 1. Emojis */}
              {['❤️', '😂', '👍', '😢', '🙏'].map((emoji) => (
                <button 
                  key={emoji}
                  onClick={() => onReact && onReact(m._id, emoji)}
                  className="text-base hover:scale-125 transition-transform px-1 cursor-pointer"
                >
                  {emoji}
                </button>
              ))}

              {/* 2. Separator Line (Sirf tab dikhega agar Delete button ho) */}
              {isMyMessage && <div className="w-[1px] h-4 bg-gray-300 mx-1"></div>}

              {/* 3. Delete Button (Inside Reaction Menu) */}
              {isMyMessage && onDeleteMessage && (
                <button
                  onClick={() => { if(window.confirm("Delete this message?")) onDeleteMessage(m._id); }}
                  className="text-red-500 hover:text-red-600 hover:scale-110 transition-transform p-1"
                  title="Delete Message"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              )}
            </div>

            {/* Message Bubble */}
            <div className={`relative max-w-[75%] rounded-2xl px-4 py-2 shadow-sm ${
              isMyMessage 
                ? 'bg-green-500 text-white rounded-tr-none' 
                : `${theme === 'dark' ? 'bg-gray-700 text-white' : 'bg-white text-gray-800'} rounded-tl-none border border-gray-100`
            }`}>
              {renderMessageContent(m)}
              
              <div className={`text-[10px] mt-1 text-right ${isMyMessage ? 'text-green-100' : 'text-gray-400'}`}>
                {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>

              {/* ❤️ Display Reaction on Message */}
              {m.reaction && (
                <div className={`absolute -bottom-3 ${isMyMessage ? 'left-0' : 'right-0'} bg-white dark:bg-gray-800 rounded-full px-1.5 py-0.5 text-xs shadow-md border border-gray-200 dark:border-gray-600 animate-bounce`}>
                  {m.reaction}
                </div>
              )}
            </div>
          </div>
        );
      })}
      <div ref={messagesEndRef} />
    </div>
  );
};

export default MessageList;