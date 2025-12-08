import React from 'react';

const SettingsSection = ({ user, theme }) => {
  return (
    <div className={`flex-1 flex flex-col items-center justify-center p-8 ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100'}`}>
      <div className={`rounded-2xl p-8 max-w-md w-full ${theme === 'dark' ? 'bg-gray-700' : 'bg-white'}`}>
        <h2 className={`text-2xl font-bold mb-6 ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>Settings</h2>
        
        <div className="space-y-4">
          {/* Account Info */}
          <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-600' : 'bg-gray-50'}`}>
            <h3 className={`font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>Account</h3>
            <p className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
              Name: {user?.name}
            </p>
            <p className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
              Email: {user?.email}
            </p>
          </div>

          {/* Connection Status */}
          <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-600' : 'bg-gray-50'}`}>
            <h3 className={`font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>Connection Status</h3>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                Connected to Server
              </span>
            </div>
            <p className="text-xs text-green-500 mt-1">Real-time chat is active</p>
          </div>
          
          {/* Theme Info */}
          <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-600' : 'bg-gray-50'}`}>
            <h3 className={`font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>Appearance</h3>
            <p className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
              Current Theme: {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsSection;