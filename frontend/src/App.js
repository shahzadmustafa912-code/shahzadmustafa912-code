import React, { useState, useEffect } from 'react';
import Signup from './components/Signup';
import Login from './components/Login';
import Chat from './components/Chat/Chat';
import './App.css';

function App() {
  const [currentPage, setCurrentPage] = useState('login'); 
  const [user, setUser] = useState(null);
  const [theme, setTheme] = useState('dark');

  useEffect(() => {
    // 1. Load Theme
    const savedTheme = localStorage.getItem('theme') || 'dark';
    setTheme(savedTheme);
    document.documentElement.className = savedTheme;

    // 2. Load User Session (FIXED CRASH ISSUE)
    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    let userInfo = null;

    if (storedUser && storedUser !== "undefined") {
      try {
        userInfo = JSON.parse(storedUser);
      } catch (error) {
        console.error("User data corrupted, clearing storage.");
        localStorage.removeItem("user"); // Kharab data delete karein
        localStorage.removeItem("token");
      }
    }

    if (userInfo && token) {
      setUser(userInfo);
      setCurrentPage('chat');
    } else {
      setCurrentPage('login');
    }
  }, []);

  // Toggle theme function
  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    document.documentElement.className = newTheme;
  };

  const switchToLogin = () => {
    setCurrentPage('login');
  };

  const switchToSignup = () => {
    setCurrentPage('signup');
  };

  const handleAuthSuccess = (userData) => {
    setUser(userData);
    // Ensure we are saving a valid object string, not undefined
    if (userData) {
      localStorage.setItem("user", JSON.stringify(userData));
    }
    setCurrentPage('chat');
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
    setCurrentPage('login');
  };

  return (
    <div className={`App ${theme === 'dark' ? 'dark-theme' : 'light-theme'}`}>
      {currentPage === 'signup' ? (
        <Signup 
          switchToLogin={switchToLogin} 
          onAuthSuccess={handleAuthSuccess}
          theme={theme}
        />
      ) : currentPage === 'login' ? (
        <Login 
          switchToSignup={switchToSignup} 
          onAuthSuccess={handleAuthSuccess}
          theme={theme}
        />
      ) : (
        <Chat 
          user={user} 
          onLogout={handleLogout}
          theme={theme}
          toggleTheme={toggleTheme}
        />
      )}
    </div>
  );
}

export default App;