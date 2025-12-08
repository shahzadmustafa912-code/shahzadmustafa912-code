import React from 'react';

const LeftNavbar = ({ 
  activeNav, 
  setActiveNav, 
  user, 
  isConnected, 
  onLogout, 
  theme, 
  toggleTheme,
  onlineUsersCount 
}) => {
  return (
    <div className="w-20 bg-gray-900 border-r border-gray-700 flex flex-col items-center py-4">
      {/* Chats Icon */}
      <button
        onClick={() => setActiveNav('chats')}
        className={`p-4 rounded-xl mb-2 transition-all duration-200 ${
          activeNav === 'chats' 
            ? 'bg-green-500 text-white' 
            : 'text-gray-400 hover:bg-gray-800 hover:text-white'
        }`}
        title="Chats"
      >
        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
      </button>

      <div className="flex-1"></div>

      {/* Theme Toggle */}
      <button
        onClick={toggleTheme}
        className={`p-4 rounded-xl mb-2 transition-all duration-200 ${
          theme === 'dark' 
            ? 'text-yellow-400 hover:bg-gray-800 hover:text-yellow-300' 
            : 'text-gray-400 hover:bg-gray-800 hover:text-yellow-600'
        }`}
      >
        {theme === 'dark' ? (
          <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
          </svg>
        ) : (
          <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 20 20">
            <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
          </svg>
        )}
      </button>

      {/* Profile Icon (FIXED: user.image -> user.profilePicture) */}
      <button
        onClick={() => setActiveNav('profile')}
        className={`p-4 rounded-xl mb-2 transition-all duration-200 ${
          activeNav === 'profile' 
            ? 'bg-green-500 text-white' 
            : 'text-gray-400 hover:bg-gray-800 hover:text-white'
        }`}
      >
        {user?.profilePicture ? (
          <img 
            src={user.profilePicture} 
            alt="Profile" 
            className="w-7 h-7 rounded-full object-cover"
          />
        ) : (
          <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        )}
      </button>

      {/* Logout */}
      <button
        onClick={onLogout}
        className="p-4 rounded-xl text-gray-400 hover:bg-gray-800 hover:text-red-500 transition-all duration-200"
      >
        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
        </svg>
      </button>

      {/* Connection Status */}
      <div className={`w-3 h-3 rounded-full mt-4 ${
        isConnected ? 'bg-green-500' : 'bg-red-500'
      }`}></div>

      {onlineUsersCount !== undefined && (
        <div className="mt-2 text-xs text-gray-400">
          {onlineUsersCount} online
        </div>
      )}
    </div>
  );
};

export default LeftNavbar;